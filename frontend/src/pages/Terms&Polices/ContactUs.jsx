import React from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function ContactUs() {
  return (
    <div className="container relative flex min-h-screen w-full flex-col items-start justify-start">
      <div className="mt-4 flex w-full items-center justify-between border-b-2 border-black p-2 px-6 pb-5 text-xl">
        <h2 className="text-left text-2xl font-bold">Contact Us</h2>
      </div>

      <section className="mt-5 grid w-full grid-cols-1 gap-10 p-4 sm:grid-cols-2 lg:w-2/3">
        <Card>
          <CardHeader>
            <CardTitle>OWNLY NOB STASH PRIVATE LIMITED</CardTitle>
          </CardHeader>
          <CardContent>
            <section className="flex w-full flex-col items-start justify-start">
              <address className="">
                <span>Address</span>
                <br />
                18-1107/A/1, Santhosh Nagar,
                <br />
                Miryalaguda, Nalgonda, <br />
                Telangana, India,
                <br />
                508207
              </address>
            </section>
          </CardContent>
          <CardFooter className="flex w-full flex-col items-start justify-start">
            Call us:{" "}
            <b>
              <a href="tel:+918639721261">+91 8639721261</a>
            </b>
            <br />
            Mail us:{" "}
            <b>
              <a href="mailto:auctions@nobstash.com">auctions@nobstash.com</a>
            </b>
          </CardFooter>
        </Card>
      </section>
    </div>
  );
}
