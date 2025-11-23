import React from "react";
import Profile from "@/assets/profile.png";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router";

function UserCard({ key, userData }) {
  const navigate = useNavigate();
  //console.log(userData.isVerified)
  
  if((userData?.isVerified) === true && (userData?.isAdmin) !== true){
  
  return ( 
     
    <div className="cursor-pointer p-3 " key={key} 
      onClick={() => { 
        navigate(`/profile/${userData.userName}`);
      }
      }>
      <div className="flex items-start justify-start gap-3">
        <div className="h-12 w-12 ">
          
          {userData?.profileImage ? (
            <img
              className="h-full w-full rounded-full object-cover"
              src={userData?.profileImage}
              alt={userData?.userName}
            />
          ) : (
            <img
              className="h-full w-full opacity-50 rounded-full object-cover"
              src={Profile}
              alt={userData?.userName}
            />
          )}
        </div>

        <div>
          <div className="font-semibold sm:text-left">@{userData?.userName}</div>
          <div className="font-small font-xs">{userData?.name}</div>
        </div>
      </div>
      
    </div>
  );}
}

export default UserCard;
