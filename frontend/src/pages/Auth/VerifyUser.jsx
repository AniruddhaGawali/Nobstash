import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { useLocation, Link } from "react-router-dom";
import useAuth from "@/redux/dispatch/useAuth";
import { ChevronLeft } from "lucide-react";
import { resetOTP } from "@/api/authApi";
import { toast } from "sonner";

const verifyUserFormSchema = z.object({
  otp: z
    .string()
    .min(6, "OTP must be exactly 6 characters long")
    .max(6, "OTP must be exactly 6 characters long"),
});

const VerifyUser = () => {
  const nav = useNavigate();
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const { verifyUser } = useAuth();

  const [resendOTPTimer, setResendOTPTimer] = useState(60);
  const [resendCount, setResendCount] = useState(0);

  const resendIntervals = [60, 120, 300, 600]; // 60s, 2min, 5min, 10min

  const verifyUserForm = useForm({
    resolver: zodResolver(verifyUserFormSchema),
    defaultValues: {
      otp: "",
    },
  });

  useEffect(() => {
    let timer;

    if (resendOTPTimer > 0) {
      timer = setInterval(() => {
        setResendOTPTimer((prev) => prev - 1);
      }, 1000);
    }

    return () => {
      clearInterval(timer);
    };
  }, [resendOTPTimer]);

  const handleResendOTP = async () => {
    const email = queryParams.get("email");

    await resetOTP(email).then((res) => {
      toast.success(res);
    });

    if (resendCount < resendIntervals.length - 1) {
      setResendCount((prevCount) => prevCount + 1);
    }
    setResendOTPTimer(resendIntervals[resendCount]);
  };

  async function onSubmit(values) {
    const email = queryParams.get("email");

    const isSuccess = await verifyUser(email, values.otp);

    if (isSuccess === true) {
      nav("/");
    } else if (isSuccess.toString().includes("Invalid")) {
      verifyUserForm.setError("otp", {
        type: "manual",
        message: isSuccess,
      });
    }
  }

  return (
    <div className="relative flex h-screen min-h-screen w-full flex-col items-center justify-center">
      <Link
        to="/"
        className="absolute left-5 top-5 flex cursor-pointer items-center text-lg text-gray-800 hover:underline"
      >
        <ChevronLeft className="mr-2 text-base" />
        <span>Home</span>
      </Link>

      <div className="flex w-full items-center justify-center">
        <img
          src="/images/full_logo.png"
          alt="logo"
          className="mb-10 flex h-12 rounded-full object-cover sm:mb-20 md:h-16"
        />
      </div>

      <Form {...verifyUserForm}>
        <form
          onSubmit={verifyUserForm.handleSubmit(onSubmit)}
          className="container w-full max-w-sm space-y-12"
        >
          <div className="mb-10">
            <h4 className="text-center text-xl font-bold">
              Verify your account
            </h4>
            <p className="mt-4 text-center text-sm text-gray-500">
              Please enter the 6-digit code sent to your email to verify your
              account.
              <br />
              <b className="text-black">{queryParams.get("email")}</b>
            </p>
          </div>

          <FormField
            control={verifyUserForm.control}
            name="otp"
            render={({ field }) => (
              <FormItem>
                <div className="justify-centerc flex flex-col items-center gap-5">
                  <FormLabel>Enter the One-Time Password</FormLabel>
                  <FormControl>
                    <InputOTP maxLength={6} {...field}>
                      <InputOTPGroup>
                        <InputOTPSlot index={0} />
                        <InputOTPSlot index={1} />
                        <InputOTPSlot index={2} />
                        <InputOTPSlot index={3} />
                        <InputOTPSlot index={4} />
                        <InputOTPSlot index={5} />
                      </InputOTPGroup>
                    </InputOTP>
                  </FormControl>
                  <FormDescription className="text-center text-sm">
                    Enter the 6-digit code sent to your email
                    <Button
                      variant="link"
                      className="px-0 font-semibold underline"
                      onClick={handleResendOTP}
                      disabled={resendOTPTimer > 0}
                    >
                      {resendOTPTimer > 0
                        ? `Resend OTP in ${resendOTPTimer}s`
                        : "Resend OTP"}
                    </Button>
                  </FormDescription>
                  <FormMessage />
                </div>
              </FormItem>
            )}
          />

          <Button type="submit" className="w-full">
            Verify
          </Button>
        </form>
      </Form>

      <p className="mt-5 cursor-pointer text-center text-sm text-gray-600">
        Not have an account?{" "}
        <Button
          variant="link"
          className="px-0 font-semibold underline"
          onClick={() => nav("/signup")}
        >
          Signup
        </Button>{" "}
        here
      </p>

      <p className="mt-5 text-center text-xs text-gray-500">
        By clicking continue, you agree to our{" "}
        <Button
          variant="link"
          className="p-0 text-xs"
          onClick={() => nav("/terms-and-policies/terms-and-conditions")}
        >
          {" "}
          Terms of Service
        </Button>{" "}
        and{" "}
        <Button
          variant="link"
          className="p-0 text-xs"
          onClick={() => nav("/terms-and-policies/privacy-policy")}
        >
          Privacy Policy
        </Button>
      </p>
    </div>
  );
};

export default VerifyUser;
