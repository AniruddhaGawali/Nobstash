const clipText = (title, limit) => {
  if (title.length > limit) {
    return `${title.substring(0, limit)}...`;
  }
  return title;
};

export default clipText;
