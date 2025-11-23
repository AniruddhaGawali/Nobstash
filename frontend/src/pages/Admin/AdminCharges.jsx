import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import React, { useEffect, useState } from "react";
import { getCharges, updateCharges } from "@/api/chargesApi";
import { toast } from "sonner";

const AdminCharges = () => {
  const [charges, setCharges] = useState({});

  const fetchCharges = () => {
    getCharges()
      .then((res) => {
        const chargesData = res.reduce((acc, charge) => {
          acc[charge.type] = charge.charge;
          return acc;
        }, {});
        setCharges(chargesData);
      })
      .catch((error) => {
        console.error(error);
      });
  };

  const onSave = () => {
    updateCharges(charges)
      .then(() => {
        toast.success("Charges updated successfully");
      })
      .catch((error) => {
        console.error(error);
      });
  };

  useEffect(() => {
    fetchCharges();
  }, []);

  return (
    <div className="container flex min-h-screen w-full">
      <div className="mb-10 flex w-full flex-col items-start justify-start">
        <section className="mt-6 flex w-full items-center justify-between border-b-2 border-black p-2 text-xl font-bold">
          <h2 className="text-xl font-bold">Auction Charges</h2>
        </section>
        <section className="container mt-10 flex w-full flex-col items-start gap-10">
          <div className="grid w-1/3 grid-cols-2 gap-6">
            <div className="border-b-2 border-black p-2 text-xl font-bold">
              Charge Type
            </div>
            <div className="border-b-2 border-black p-2 text-xl font-bold">
              Amount
            </div>
            {Object.keys(charges).map((key) => (
              <>
                <b>{key}</b>
                <Input
                  value={charges[key]}
                  onChange={(e) =>
                    setCharges({ ...charges, [key]: e.target.value })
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
  );
};

export default AdminCharges;
