import { Input } from "@/components/ui/input";
import React from "react";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { MdAddCircleOutline } from "react-icons/md";
import { BiMinusCircle } from "react-icons/bi";

const ConsultationAppointmentTemplateForm = ({
  appointments,
  setAppointment,
}) => {
  const handleInputChange = (index, field, value) => {
    const newAppointment = [...appointments];
    newAppointment[index][field] = value;
    setAppointment(newAppointment);
  };

  return (
    <table className="border-spacing-4 gap-4">
      <thead>
        <tr>
          <th className="text-nowrap p-4">Duration of Appointment</th>
          <th className="text-nowrap p-4"></th>
          <th className="text-nowrap p-4">Price</th>
        </tr>
      </thead>
      <tbody>
        {appointments.map((appointment, index) => (
          <tr key={index}>
            <td className="p-4">
              <Input
                placeholder="Time"
                value={appointment.time}
                onChange={(e) =>
                  handleInputChange(index, "time", e.target.value)
                }
                type="number"
              />
            </td>
            <td className="p-4">
              <Select
                onValueChange={(value) =>
                  handleInputChange(index, "unit", value)
                }
                className="mr-2"
                value={appointment.type}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="min">Min</SelectItem>
                  <SelectItem value="hours">Hours</SelectItem>
                </SelectContent>
              </Select>
            </td>
            <td className="p-4">
              <Input
                placeholder="Price"
                value={appointment.price}
                onChange={(e) =>
                  handleInputChange(index, "price", e.target.value)
                }
                type="number"
              />
            </td>
            <td className="p-4">
              <BiMinusCircle
                onClick={() => {
                  setAppointment((prev) => prev.filter((_, i) => i !== index));
                }}
                className="cursor-pointer text-4xl"
              />
            </td>
          </tr>
        ))}
        <tr>
          <td className="p-4">
            <Input disabled placeholder="Time" />
          </td>
          <td className="p-4">
            <Select className="mr-2" disabled>
              <SelectTrigger>
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="min">Min</SelectItem>
                <SelectItem value="hours">Hours</SelectItem>
              </SelectContent>
            </Select>
          </td>
          <td className="p-4">
            <Input disabled placeholder="Price" />
          </td>
          <td className="p-4">
            <MdAddCircleOutline
              className="cursor-pointer text-4xl"
              onClick={() => {
                setAppointment((prev) => [
                  ...prev,
                  {
                    time: "",
                    type: "",
                    price: "",
                  },
                ]);
              }}
            />
          </td>
        </tr>
      </tbody>
    </table>
  );
};

export default ConsultationAppointmentTemplateForm;
