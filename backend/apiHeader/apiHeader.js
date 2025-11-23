// apiHeader/apiHeader.js

const getJwtToken = require('../utils/getJwtToken');

const getApiHeaders = async () => {
    const token = await getJwtToken();
    return {
        'authorization': `${token}`,
        'x-api-key': process.env.API_KEY,
    };
};

module.exports = { getApiHeaders };
