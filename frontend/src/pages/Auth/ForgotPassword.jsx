import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import useAuth from "../../redux/dispatch/useAuth";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
// import ReCAPTCHA from "react-google-recaptcha";
import { ChevronLeft } from "lucide-react";

const forgotPasswordFormSchema = z.object({
  email: z.string().email(),
});

const Login = () => {
  const nav = useNavigate();

  const { forgotPassword } = useAuth();
  const [isCaptchaVerifed, setIsCaptchaVerifed] = useState(true);

  const forgotPasswordForm = useForm({
    resolver: zodResolver(forgotPasswordFormSchema),
    defaultValues: {
      email: "",
    },
  });

  async function onSubmit(values) {
    const res = await forgotPassword(values.email);
    if (res == true) {
      nav("/reset-password?email=" + values.email);
    } else if (res.toString().includes("Not Found")) {
      forgotPasswordForm.setError("email", { message: res });
    }
  }

  function onChangeCaptacha(value) {
    console.log("Captcha value:", value);
    setIsCaptchaVerifed(true);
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

      <Form {...forgotPasswordForm}>
        <form
          onSubmit={forgotPasswordForm.handleSubmit(onSubmit)}
          className="container w-full max-w-sm space-y-4"
        >
          <div className="mb-10">
            <h4 className="text-center text-xl font-bold">Forgot Password</h4>
          </div>

          <FormField
            control={forgotPasswordForm.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email</FormLabel>
                <FormControl>
                  <Input placeholder="email" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* <ReCAPTCHA
            sitekey="6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI"
            onChange={onChangeCaptacha}
          /> */}

          <Button type="submit" className="w-full" disabled={!isCaptchaVerifed}>
            Send Mail
            {/* {OTP} */}
          </Button>
        </form>{" "}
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

export default Login;
