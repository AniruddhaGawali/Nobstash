import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  searchUser,
  updateUserDetails,
  getUserFollowFollowing,
} from "@/api/userApi";
import { User } from "lucide-react";
import { toast } from "sonner";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { verifyUserByAdmin } from "@/api/authApi";
import { useNavigate } from "react-router";
import {
  getUserBalance,
  creditUserBalance,
  debitUserBalance,
} from "@/api/paymentApi";
import { getNobCoinBalance, updatetNobCoinBalance } from "@/api/nobCoinApi";
import { getAuctionsByUserId } from "@/api/auctionsApi";

const emailFormSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
});

const phoneFormSchema = z.object({
  phone: z
    .string()
    .min(10)
    .max(10)
    .regex(/^[0-9]{10}$/, "Please enter a valid 10 digit phone number"),
});

const userNameFormSchema = z.object({
  userName: z
    .string()
    .min(3)
    .max(50)
    .regex(/^[a-zA-Z0-9_]{3,50}$/, {
      message: "Please enter a valid username",
    }),
});

const balanceFormSchema = z.object({
  amount: z
    .string()
    .min(1)
    .regex(/^[0-9]*$/, {
      message: "Please enter a valid amount",
    }),
});

const nobCoinBalanceFormSchema = z.object({
  amount: z
    .string()
    .min(1)
    .regex(/^[0-9]*$/, {
      message: "Please enter a valid amount",
    }),
});

function AdminUsers() {
  const navigate = useNavigate();
  const [users, setUsers] = useState(null);
  const [userName, setUserName] = useState(null);
  const [email, setEmail] = useState(null);
  const [phone, setPhone] = useState(null);
  const [amount, setAmount] = useState(0);
  const [nobCoinAmount, setNobCoinAmount] = useState(0);
  const [prevBalance, setPrevBalance] = useState(0);

  const [toChangeUserName, setToChangeUserName] = useState(false);
  const [toChangeEmail, setToChangeEmail] = useState(false);
  const [toChangePhone, setToChangePhone] = useState(false);
  const [toChangeAmount, setToChangeAmount] = useState(false);
  const [toChangeNobCoins, setToChangeNobCoins] = useState(false);
  const [followerFollowing, setFollowerFollowing] = useState(null);
  const [totalPost, setTotalPost] = useState(0);

  const emailForm = useForm({
    resolver: zodResolver(emailFormSchema),
    defaultValues: {
      email: email,
    },
  });

  const phoneForm = useForm({
    resolver: zodResolver(phoneFormSchema),
    defaultValues: {
      phone: phone,
    },
  });

  const userNameForm = useForm({
    resolver: zodResolver(userNameFormSchema),
    defaultValues: {
      userName: userName,
    },
  });

  const balanceForm = useForm({
    resolver: zodResolver(balanceFormSchema),
    defaultValues: {
      amount: 0,
    },
  });

  const nobCoinBalanceForm = useForm({
    resolver: zodResolver(nobCoinBalanceFormSchema),
    defaultValues: {
      amount: 0,
    },
  });

  const updateUser = async () => {
    const emailIsValid = await emailForm.trigger("email");
    const phoneIsValid = await phoneForm.trigger("phone");
    const userNameIsValid = await userNameForm.trigger("userName");

    if (!emailIsValid || !phoneIsValid || !userNameIsValid) {
      toast.error("Please fix the errors before submitting.");
      return;
    }

    const data = await updateUserDetails(userName, email, phone, users._id);
    if (data.user) {
      toast.success("User details updated successfully");
      setUsers(data.user);
      setUserName(data.user.userName);
      setEmail(data.user.email);
      setPhone(data.user.phone);
    } else {
      toast.error(data);

      if (data.includes("Email")) {
        emailForm.setError("email", {
          type: "manual",
          message: data,
        });
      } else if (data.includes("Username")) {
        userNameForm.setError("userName", {
          type: "manual",
          message: data,
        });
      } else if (data.includes("Phone")) {
        phoneForm.setError("phone", {
          type: "manual",
          message: data,
        });
      }
    }
  };

  const updateUserBalance = async () => {
    const balanceIsValid = await balanceForm.trigger("amount");

    if (!balanceIsValid) {
      toast.error("Please fix the errors before submitting.");
      return;
    }

    if (amount === prevBalance) {
      toast.error("No changes detected");
      return;
    }

    if (amount > prevBalance) {
      await creditUserBalance(users._id, amount - prevBalance);
    }
    if (amount < prevBalance) {
      await debitUserBalance(users._id, prevBalance - amount);
    }

    toast.success("Amount changed successfully");
  };

  const verifyUser = async () => {
    const data = await verifyUserByAdmin(users._id);
    if (data) {
      toast.success("User verified successfully");
      setUsers((prev) => ({ ...prev, isVerified: true }));
    } else {
      toast.error("Failed to verify user", {
        action: {
          text: "Raise a ticket",
          onClick: () => {
            navigate("/support");
            toast.dismiss();
          },
        },
      });
    }
  };

  const updateUserNobCoinBalance = async () => {
    const balanceIsValid = await nobCoinBalanceForm.trigger("amount");

    if (!balanceIsValid) {
      toast.error("Please fix the errors before submitting.");
      return;
    }

    updatetNobCoinBalance(users._id, nobCoinAmount)
      .then((res) => {
        console.log(res);
        toast.success("Amount changed successfully");
      })
      .catch((err) => {
        console.error(err);
        toast.error("Failed to change amount");
      });

    toast.success("Amount changed successfully");
  };

  const getUser = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const search = formData.get("search");

    const data = await searchUser(search);
    if (data) {
      const userBalance = await getUserBalance(data._id);
      const userNobCoinBalance = await getNobCoinBalance(data._id);
      const followerFollowing = await getUserFollowFollowing(data._id);
      const totalPost = await getAuctionsByUserId(data._id);

      console.log(userNobCoinBalance);

      setTotalPost(totalPost.length);
      setAmount(userBalance);
      setNobCoinAmount(userNobCoinBalance);
      setFollowerFollowing(followerFollowing);
      setPrevBalance(userBalance);
      setUsers(data);
      setUserName(data.userName);
      setEmail(data.email);
      setPhone(data.phone);
    }
  };

  useEffect(() => {
    emailForm.clearErrors();
    phoneForm.clearErrors();
    userNameForm.clearErrors();

    emailForm.setValue("email", email);
    phoneForm.setValue("phone", phone);
    userNameForm.setValue("userName", userName);
  }, [users]);

  console.log(users);

  return (
    <div className="container relative flex min-h-screen w-full flex-col items-start justify-start">
      <div className="mt-4 flex w-full items-center justify-between border-b-2 border-black p-2 px-6 pb-5 text-xl font-bold">
        <h2 className="text-left text-2xl font-bold">Users</h2>

        <form
          onSubmit={getUser}
          className="flex w-full max-w-sm items-center justify-between space-x-4"
        >
          <Input
            placeholder="Search users"
            className="max-w-sm"
            name="search"
          />

          <Button type="submit">Search</Button>
        </form>
      </div>

      <div className="container flex w-full items-start justify-start border-b-2 border-black py-5">
        <section className="flex w-full flex-col items-start justify-start space-y-4 rounded-lg p-4">
          <span className="text-left text-xl font-bold">
            {users && ("@" + users.userName ?? "Username")}
          </span>

          <div className="flex h-24 w-24 items-center justify-center rounded-full bg-gray-400">
            {users && users.profileImage ? (
              <img
                src={users.profileImage}
                alt="Profile"
                className="h-24 w-24 rounded-full border"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center font-bold text-white">
                <User className="text-3xl" />
              </div>
            )}
          </div>

          <div className="text-left text-base font-bold">
            {users && (users.name ?? "Name")}
          </div>
          <div className="text-left text-base">
            {users && (users.bio ?? "Bio")}
          </div>
        </section>

        <section className="container flex w-full flex-col items-center justify-start space-y-4 rounded-lg p-4">
          {users && users.kycStatus === "VERIFIED" && (
            <Button variant="secondary" className="w-1/2">
              KYC Verified
            </Button>
          )}
          <div className="flex w-full items-start justify-between space-x-4 rounded-lg p-4 text-xl font-bold">
            <div className="flex w-full flex-col items-center justify-between rounded-lg p-4">
              <span>
                {followerFollowing && followerFollowing.followers
                  ? followerFollowing.followers
                  : 0}
              </span>
              <span>Follower</span>
            </div>
            <div className="flex w-full flex-col items-center justify-between rounded-lg p-4">
              <span>
                {followerFollowing && followerFollowing.following
                  ? followerFollowing.following
                  : 0}
              </span>
              <span>Following</span>
            </div>
            <div className="flex w-full flex-col items-center justify-between rounded-lg p-4">
              <span>{totalPost}</span>
              <span>Post</span>
            </div>
          </div>
        </section>
      </div>

      <div className="container mt-10 flex w-full flex-col items-center justify-between gap-5 p-2 px-6 py-5">
        <div className="flex w-full items-center justify-start space-x-4">
          <span className="w-1/12 font-bold">Username</span>
          <Form {...userNameForm}>
            <form className="flex max-w-lg items-center justify-center gap-5">
              <FormField
                control={userNameForm.control}
                name="userName"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <Input
                        placeholder="Username"
                        value={userName}
                        onChange={(e) => {
                          userNameForm.setValue("userName", e.target.value);
                          setUserName(e.target.value);
                        }}
                        className="w-[20vw]"
                        disabled={!toChangeUserName}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button
                type="button"
                onClick={() => {
                  setToChangeUserName(!toChangeUserName);
                  if (toChangeUserName) {
                    updateUser();
                  }
                }}
              >
                {toChangeUserName ? "Save" : "Change Username"}
              </Button>
            </form>
          </Form>
        </div>

        <div className="flex w-full items-center justify-start space-x-4">
          <span className="w-1/12 font-bold">Email</span>
          <Form {...emailForm}>
            <form className="flex max-w-lg items-center justify-center gap-5">
              <FormField
                control={emailForm.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <Input
                        placeholder="Email"
                        value={email}
                        onChange={(e) => {
                          emailForm.setValue("email", e.target.value);
                          setEmail(e.target.value);
                        }}
                        className="w-[20vw]"
                        disabled={!toChangeEmail}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button
                type="button"
                onClick={() => {
                  setToChangeEmail(!toChangeEmail);
                  if (toChangeEmail) {
                    updateUser();
                  }
                }}
              >
                {toChangeEmail ? "Save" : "Change Email"}
              </Button>
            </form>
          </Form>
        </div>

        <div className="flex w-full items-center justify-start space-x-4">
          <span className="w-1/12 font-bold">Mobile</span>
          <Form {...phoneForm}>
            <form className="flex max-w-lg items-center justify-center gap-5">
              <FormField
                control={phoneForm.control}
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <Input
                        placeholder="Mobile"
                        value={phone}
                        onChange={(e) => {
                          phoneForm.setValue("phone", e.target.value);
                          setPhone(e.target.value);
                        }}
                        className="w-[20vw]"
                        disabled={!toChangePhone}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button
                type="button"
                onClick={() => {
                  setToChangePhone(!toChangePhone);
                  if (toChangePhone) {
                    updateUser();
                  }
                }}
              >
                {toChangePhone ? "Save" : "Change Phone"}
              </Button>
            </form>
          </Form>
        </div>

        <div className="flex w-full items-center justify-start space-x-4">
          <span className="w-1/12 font-bold">Balance</span>
          <Form {...balanceForm}>
            <form className="flex max-w-lg items-center justify-center gap-5">
              <FormField
                control={balanceForm.control}
                name="amount"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <Input
                        placeholder="Balance"
                        value={amount}
                        type="number"
                        onFocus={(e) =>
                          e.target.addEventListener(
                            "wheel",
                            function (e) {
                              e.preventDefault();
                            },
                            { passive: false },
                          )
                        }
                        onChange={(e) => {
                          balanceForm.setValue("amount", e.target.value);
                          setAmount(e.target.value);
                        }}
                        className="w-[20vw]"
                        disabled={!toChangeAmount}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button
                type="button"
                onClick={() => {
                  setToChangeAmount(!toChangeAmount);
                  if (toChangeAmount) {
                    updateUserBalance();
                  }
                }}
              >
                {toChangeAmount ? "Save" : "Change Amount"}
              </Button>
            </form>
          </Form>
        </div>

        <div className="flex w-full items-center justify-start space-x-4">
          <span className="w-1/12 font-bold">Nob Coins Balance</span>
          <Form {...nobCoinBalanceForm}>
            <form className="flex max-w-lg items-center justify-center gap-5">
              <FormField
                control={nobCoinBalanceForm.control}
                name="amount"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <Input
                        placeholder="Nob Coins"
                        value={nobCoinAmount}
                        type="number"
                        onFocus={(e) =>
                          e.target.addEventListener(
                            "wheel",
                            function (e) {
                              e.preventDefault();
                            },
                            { passive: false },
                          )
                        }
                        onChange={(e) => {
                          nobCoinBalanceForm.setValue("amount", e.target.value);
                          setNobCoinAmount(e.target.value);
                        }}
                        className="w-[20vw]"
                        disabled={!toChangeNobCoins}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button
                type="button"
                onClick={() => {
                  setToChangeNobCoins(!toChangeNobCoins);
                  if (toChangeNobCoins) {
                    updateUserNobCoinBalance();
                  }
                }}
              >
                {toChangeNobCoins ? "Save" : "Change Amount"}
              </Button>
            </form>
          </Form>
        </div>
      </div>

      <div className="container flex w-full items-center justify-start gap-5 p-2 px-6 py-5">
        <Button className="mt-10 w-1/6">Delete User</Button>
        <Button className="mt-10 w-1/6">Block User</Button>
        <Button
          className="mt-10 w-1/6"
          onClick={async () => {
            if (users) {
              await verifyUser();
            }
          }}
          disabled={users && users.isVerified}
        >
          {users && users.isVerified ? "Verified" : "Verify User"}
        </Button>
      </div>
    </div>
  );
}

export default AdminUsers;
