// @ts-ignore

import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import useAuth from "../../redux/dispatch/useAuth";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
// import ReCAPTCHA from "react-google-recaptcha";

import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { ChevronLeft } from "lucide-react";

const phoneRegExp = new RegExp("^[0-9]{10}$");
const usernameRegExp = new RegExp("^[a-z0-9_]{3,50}$");
const passwordRegExp = new RegExp("^[a-zA-Z0-9!@#$%^&*()_+]{6,50}$");

const signupFormSchema = z.object({
  username: z
    .string()
    .min(3)
    .max(50)
    .regex(
      usernameRegExp,
      "Username can only contain lowercase letters, numbers, and underscores.",
    ),
  email: z.string().email("Please enter a valid email address"),
  phone: z
    .string()
    .min(10, "Phone number must be 10 digits")
    .max(10, "Phone number must be 10 digits")
    .regex(phoneRegExp, "Phone number must be 10 digits"),
  password: z
    .string()
    .min(2)
    .max(50)
    .regex(passwordRegExp, "Select a strong password"),
  confirmPassword: z.string().min(2).max(50),
});

const SignupForm = () => {
  const navigate = useNavigate();

  const { signup } = useAuth();
  const [isCaptchaVerifed, setIsCaptchaVerifed] = useState(true);

  const signupForm = useForm({
    resolver: zodResolver(signupFormSchema),
    defaultValues: {
      username: "",
      email: "",
      phone: "",
      password: "",
      confirmPassword: "",
    },
  });

  async function onSubmit(values) {
    if (values.password !== values.confirmPassword) {
      return signupForm.setError("confirmPassword", {
        type: "manual",
        message: "Passwords do not match",
      });
    } else {
      const isSuccessed = await signup(
        values.username,
        values.email.toLowerCase(),
        values.phone,
        values.password,
      );
      if (isSuccessed == true) {
        navigate(`/verify-user?email=${values.email}`);
      } else if (isSuccessed.toString().includes("Email")) {
        signupForm.setError("email", {
          type: "manual",
          message: isSuccessed,
        });
      } else if (isSuccessed.toString().includes("Username")) {
        signupForm.setError("username", {
          type: "manual",
          message: isSuccessed,
        });
      } else if (isSuccessed.toString().includes("Phone")) {
        signupForm.setError("phone", {
          type: "manual",
          message: isSuccessed,
        });
      }
    }
  }

  function onChangeCaptacha(value) {
    console.log("Captcha value:", value);
    setIsCaptchaVerifed(true);
  }

  return (
    <div className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-scroll">
      <Link
        to="/"
        className="absolute left-5 top-5 flex cursor-pointer items-center text-lg text-gray-800 hover:underline"
      >
        <ChevronLeft className="mr-2 text-base" />
        <span>Home</span>
      </Link>

      <div className="mt-28 flex w-full items-center justify-center">
        <img
          src="/images/full_logo.png"
          alt="logo"
          className="mb-10 flex h-12 rounded-full object-cover sm:mb-20 md:h-16"
        />
      </div>

      <Form {...signupForm}>
        <form
          onSubmit={signupForm.handleSubmit(onSubmit)}
          className="container w-full max-w-sm space-y-4"
        >
          <div className="mb-10">
            <h4 className="text-center text-xl font-bold">Create an account</h4>
            <p className="cursor-pointer text-center text-sm text-gray-600">
              Enter your email to sign up for this platform.
            </p>
          </div>

          <FormField
            control={signupForm.control}
            name="username"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Username</FormLabel>
                <FormControl>
                  <Input placeholder="username" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={signupForm.control}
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
          <FormField
            control={signupForm.control}
            name="phone"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Phone</FormLabel>
                <FormControl>
                  <Input placeholder="phone number" type="tel" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={signupForm.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Password</FormLabel>
                <FormControl>
                  <Input placeholder="password" {...field} type="password" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={signupForm.control}
            name="confirmPassword"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Confirm Password</FormLabel>
                <FormControl>
                  <Input
                    placeholder="confirm password"
                    {...field}
                    type="password"
                  />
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
            Sign Up with Email
          </Button>
        </form>{" "}
      </Form>

      <p className="mt-5 cursor-pointer text-center text-sm text-gray-600">
        Already have an account?{" "}
        <Button
          variant="link"
          className="px-0 font-semibold underline"
          onClick={() => navigate("/login")}
        >
          Login
        </Button>{" "}
        here
      </p>

      <p className="mt-5 text-center text-xs text-gray-500">
        By clicking continue, you agree to our{" "}
        <Button
          variant="link"
          className="p-0 text-xs"
          onClick={() => navigate("/terms-and-policies/terms-and-conditions")}
        >
          {" "}
          Terms of Service
        </Button>{" "}
        and{" "}
        <Button
          variant="link"
          className="p-0 text-xs"
          onClick={() => navigate("/terms-and-policies/privacy-policy")}
        >
          Privacy Policy
        </Button>
      </p>
    </div>
  );
};

export default SignupForm;
