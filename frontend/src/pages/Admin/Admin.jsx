import React from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useNavigate } from "react-router-dom";

const AdminPage = () => {
  const navigate = useNavigate();
  const cards = [
    {
      title: "Ad Banner",
      description: "Manage Ads",
      link: "/admin/ads",
    },
    {
      title: "Nob Chat",
      description: "Manage Personal Chat",
      link: "/admin/chat",
    },
    {
      title: "Live Nob Chat",
      description: "Manage Auction Chat",
      link: "/admin/live-chat",
    },
    {
      title: "Announcement",
      description: "Notify All Users",
      link: "/admin/announcement",
    },
    {
      title: "Charges",
      description: "Set Up Charges",
      link: "/admin/charges",
    }
  ];

  return (
    <div className="container flex min-h-screen w-full">
      <div className="mb-10 flex w-full flex-col items-start justify-start">
        <section className="mt-6 flex w-full items-center justify-between border-b-2 border-black p-2 text-xl font-bold">
          <h2 className="text-xl font-bold">Admin Home</h2>
        </section>
        <section className="container mt-10 grid grid-cols-2 items-center justify-center gap-10">
          {cards.map((card, index) => (
            <Card
              className="min-h-[200px] w-2/3 shadow-md hover:cursor-pointer"
              key={index}
              onClick={() => navigate(card.link)}
            >
              <CardHeader>
                <CardTitle>{card.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>{card.description}</CardDescription>
              </CardContent>
            </Card>
          ))}
        </section>
      </div>
    </div>
  );
};

export default AdminPage;
