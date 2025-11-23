import React, { useState, useEffect } from "react";
import axiosInstance from "@/api/axios";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function PricePage() {
  const [auctionCommisionCharge, setAuctionCommisionCharge] = useState(null);

  const getCharge = async (type, setCharge) => {
    try {
      const res = await axiosInstance.get(`/charge/find/${type}`);
      setCharge(res.data.charge);
    } catch (error) {
      console.error(`Error fetching charge for ${type}:`, error);
      setCharge(null);
    }
  };

  useEffect(() => {
    getCharge('Auction commission', setAuctionCommisionCharge);
  }, []);

  return (
    <div className="container relative flex min-h-screen w-full flex-col items-start justify-start">
      <div className="mt-4 flex w-full items-center justify-between border-b border-black p-2  text-xl">
        <h2 className="text-left text-lg font-bold">Pricing</h2>
      </div>

      <section className="mt-2 grid w-full grid-cols-1 gap-10 p-4 sm:grid-cols-2 lg:w-2/3">
        <Card>
          <CardHeader>
            <CardTitle>Auctions</CardTitle>
          </CardHeader>
          <CardContent>
            <h3 className="text-2xl font-bold text-gray-400">{auctionCommisionCharge}% Commission</h3>
          </CardContent>
          <CardFooter>
            <p className="text-xs font-bold text-gray-400">
              *of total Bid Value from Seller
            </p>
          </CardFooter>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Nob Coins</CardTitle>
          </CardHeader>
          <CardContent>
            <h3 className="text-2xl font-bold text-gray-400">30% Commission</h3>
          </CardContent>
          <CardFooter>
            <p className="text-xs font-bold text-gray-400">
              *of every Transaction from Reciever
            </p>
          </CardFooter>
        </Card>
      </section>
    </div>
  );
}
