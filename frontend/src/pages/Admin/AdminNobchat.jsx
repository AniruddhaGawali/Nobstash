import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import React, { useEffect, useState } from "react";
import { getNobChatCoin, updateNobChatCoin } from "@/api/nobCoinApi";
import { toast } from "sonner";

const AdminNobchat = () => {
  const [nobcoins, setNobcoins] = useState({
    50: 0,
    100: 0,
    150: 0,
    200: 0,
    250: 0,
  });

  const getCoins = () => {
    getNobChatCoin()
      .then((res) => {
        setNobcoins(res);
      })
      .catch((error) => {
        console.log(error);
      });
  };

  const onSave = () => {
    updateNobChatCoin(nobcoins)
      .then((res) => {
        console.log(res);
        toast.success("Coins updated successfully");
      })
      .catch((error) => {
        console.log(error);
      });
  };

  useEffect(() => {
    getCoins();
  }, []);

  return (
    <>
      <div className="container flex min-h-screen w-full">
        <div className="mb-10 flex w-full flex-col items-start justify-start">
          <section className="mt-6 flex w-full items-center justify-between border-b-2 border-black p-2 text-xl font-bold">
            <h2 className="text-xl font-bold">Nobchat Coin</h2>
          </section>
          <section className="container mt-10 flex w-full flex-col items-start gap-10">
            <div className="grid w-1/3 grid-cols-2 gap-6">
              <div className="border-b-2 border-black p-2 text-xl font-bold">
                Characters
              </div>
              <div className="border-b-2 border-black p-2 text-xl font-bold">
                Alloted Coins
              </div>
              {Object.keys(nobcoins).map((key) => (
                <>
                  <b>{key} Characters</b>
                  <Input
                    value={nobcoins[key]}
                    onChange={(e) =>
                      setNobcoins({ ...nobcoins, [key]: e.target.value })
                    }
                    min={0}
                    type="number"
                  />
                </>
              ))}
            </div>
            <Button className="w-1/3" onClick={onSave}>
              Save
            </Button>
          </section>
        </div>
      </div>
    </>
  );
};

export default AdminNobchat;
