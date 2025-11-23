import React, { useState, useEffect } from 'react';
import useAuth from '@/redux/dispatch/useAuth';
import axiosInstance from '@/api/axios';
import { toast } from "sonner";


const LiveChat = () => {
  const [multiple, setMultiple] = useState(1);
  const [error, setError] = useState('');
  const { auth } = useAuth();
  const id = auth.user.id;

  useEffect(() => {
    // Fetch settings from the backend
    const fetchSettings = async () => {
      try {
        const response = await axiosInstance.get(`/livesettings/get-settings/${id}`);
        const { multiple, characterCoins ,isDisabled} = response.data;
        setMultiple(multiple);
        //console.log("Live chat settings:",response.data)
        //console.log("isDisabled:",isDisabled)
        // You might want to set characterCoins in state if needed for display
      } catch (error) {
        console.error('Error fetching settings:', error);
      }
    };

    fetchSettings();
  }, [id]);

  const handleMultipleChange = (e) => {
    const value = e.target.value;
    const intValue = parseInt(value, 10);

    if (!value) {
      setError('Value is required');
      setMultiple('');
    } else if (isNaN(intValue)) {
      setError('Value must be an integer');
    } else if (intValue < 1) {
      setError('Value must be greater than or equal to 1');
    } else {
      setError('');
      setMultiple(intValue);
    }
  };

  const handleWheel = (e) => {
    e.preventDefault();
  };

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
    }
  };

  const characterCoins = [
    { characters: 50, coins: 5 },
    { characters: 100, coins: 8 },
    { characters: 150, coins: 10 },
    { characters: 200, coins: 12 },
    { characters: 250, coins: 15 },
  ];

  const saveSettings = async () => {
    // Calculate multiplied coins
    const updatedCharacterCoins = characterCoins.map(item => ({
      ...item,
      multipliedCoins: item.coins * multiple
    }));
    try {
      const response = await axiosInstance.post('/livesettings/save-settings', {
        userId: id,
        multiple,
        characterCoins: updatedCharacterCoins,
      });

      //console.log(response.data);
      toast.success('Settings saved successfully');
    } catch (error) {
      console.error('Error saving settings:', error);      
      toast.error('Error saving settings:', error);      

    }
  };

  return (
    <div className="mx-4 mt-2">
      <div className="font-bold p-2 border-b border-black text-xl">Live Nob Chat</div>

      <div className="mt-3 pb-2">
        <div className="font-medium text-md mb-4">
          Set number of coins that has to be collected from users to send text messages in your auction Live Chat
        </div>
        <div className="mb-4 ">
          <label htmlFor="multiple" className="font-normal w-1/2">
            Choose your Multiple:
          </label>
          <input
            type="number"
            id="multiple"
            value={multiple}
            onChange={handleMultipleChange}
            onWheel={handleWheel}
            onKeyDown={handleKeyDown}
            onFocus={(e) =>
              e.target.addEventListener(
                "wheel",
                function (e) {
                  e.preventDefault();
                },
                { passive: false }
              )
            }
            className="ml-4 p-1 border-black font-bold border shadow-md text-center rounded no-arrows w-2/12 sm:4/12"
            min="1"
            step="1"
          />
          {error && <div className="text-red-500 mt-1">{error}</div>}
        </div>

        <div className="grid grid-cols-4 gap-1 py-3 justify-items-center text-center border-y border-gray-300">
          <div className="font-bold">Characters</div>
          <div className="font-bold">Base Nob Coins</div>
          <div className="font-bold ">Multiple</div>
          <div className="font-bold">Coins Collected from Sender</div>
        </div>
        <div className="grid grid-cols-4 w-full justify-items-center border-b border-gray-300 gap-1 py-2 mt-2">
          {characterCoins.map((item) => (
            <div key={item.characters} className="contents">
              <div className=" py-1 pr-1 w-fit font-bold">
                {item.characters} <span className="font-normal text-md">characters</span>
              </div>
              <div className="py-1 px-0.5 border text-gray-600 bg-gray-300 border-gray-400 rounded-lg text-center shadow-md w-full font-medium">
                {item.coins} <div className="font-normal text-sm">Nob Coins</div>
              </div>
              <div className="border border-gray-400  text-gray-600 bg-gray-100 rounded-lg py-3 shadow-md w-full font-semibold  text-center">
                {multiple}x
              </div>
              <div className="py-1 px-0.5 border border-gray-400 text-gray-900 bg-gray-100 rounded-lg shadow-md w-full text-center font-bold">
                {item.coins * multiple} <div className="font-normal text-sm">Nob Coins</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-2 mb-4 flex justify-start">
        <button
          className="px-6 py-4 bg-white text-black border-black border rounded-lg hover:text-white hover:bg-black shadow-md"
          onClick={saveSettings}
        >
          Save Details
        </button>
      </div>
    </div>
  );
};

export default LiveChat;
