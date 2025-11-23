const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

function getRandomLetter() {
  return letters[Math.floor(Math.random() * letters.length)];
}

function getRandomNumber() {
  return Math.floor(Math.random() * 10);
}

const generateRandomId = (objectId, date) => {
  let randomLetters = '';
  for (let i = 0; i < 4; i++) {
    randomLetters += getRandomLetter();
  }

  let randomNumbers = '';
  for (let i = 0; i < 4; i++) {
    randomNumbers += getRandomNumber();
  }

  const uniquePart = objectId.toString().slice(-2) + date.getMilliseconds().toString().padStart(3, '0');
  const randomId = `${randomLetters}${uniquePart}${randomNumbers}`;
  
  return randomId;
};

const generateRoomId = (sender, receiver) => {
  const ids = [sender.toString(), receiver.toString()].sort();
  return ids.join('');
};
const generateInvoiceNumber = (prefix, date) => {
  let randomNumbers = '';
  for (let i = 0; i < 4; i++) {
    randomNumbers += getRandomNumber();
  }
  const invoiceNumber = prefix + date.toISOString().split('T')[0].replace(/-/g, '')+ 
                                  date.getHours().toString().padStart(2, '0')+ 
                                  date.getMinutes().toString().padStart(2, '0') + 
                                  date.getSeconds().toString().padStart(2, '0')+ 
                                  date.getMilliseconds().toString().padStart(3, '0')+
                                  randomNumbers;
  return invoiceNumber;
};

module.exports = { 
    generateRandomId,
    generateRoomId,
    generateInvoiceNumber
};