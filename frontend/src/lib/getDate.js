function getDate(dateString, timeString) {
  const date = new Date(dateString);
  const time = new Date(timeString);
  date.setHours(
    time.getHours(),
    time.getMinutes(),
    time.getSeconds(),
    time.getMilliseconds(),
  );
  return new Date(date);
}

export default getDate;
