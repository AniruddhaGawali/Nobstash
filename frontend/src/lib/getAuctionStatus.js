const getAuctionStatus = (auction) => {
  const currentDate = new Date();
  const startDate = new Date(auction.StartDate);
  const endDate = new Date(auction.EndDate);
  const status = auction.Status;

  if (endDate < currentDate) {
    return "Closed";
  } else if (status === "Pending") {
    return "Approval Pending";
  } else if (status === "Rejected") {
    return "Rejected";
  } else if (
    status === "Revoke" &&
    endDate >= currentDate &&
    startDate <= currentDate
  ) {
    return "Hold";
  } else if (status === "Revoke") {
    return "Revoked";
  } else if (
    status === "Approved" &&
    startDate <= currentDate &&
    endDate >= currentDate
  ) {
    return "Live";
  } else return "Approved";
};

export default getAuctionStatus;
