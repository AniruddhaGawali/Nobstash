const axios = require('axios');
const { getApiHeaders } = require('../apiHeader/apiHeader');
const { 
    OtpRequest, 
    OtpVerification, 
    Pan, 
    Gst, 
    Cin, 
    Din, 
    Bank 
} = require('../models/Kyc');
const User = require('../models/User');
const Notification = require("../models/Notification");
const { encrypt, decrypt } = require('../utils/cryptoUtils');

exports.generateOTP = async (req, res) => {
    const { user_id, aadhaar_number, consent, reason } = req.body;
    try {
        const headers = await getApiHeaders();
        const response = await axios.post(
            `${process.env.API_BASE_URL}/kyc/aadhaar/okyc/otp`,
            {
                "@entity": "in.co.sandbox.kyc.aadhaar.okyc.otp.request",
                aadhaar_number,
                consent,
                reason
            },
            { headers }
        );

        // Encrypt the Aadhaar number and response before saving
        const encryptedAadhaar = encrypt(aadhaar_number);
        const encryptedResponse = encrypt(response.data);

        const otpRequestData = {
            user: user_id,
            aadhaar_number: encryptedAadhaar,
            consent,
            reason,
            response: encryptedResponse
        };

        await OtpRequest.findOneAndUpdate(
            { user: user_id },
            otpRequestData,
            { upsert: true, new: true }
        );

        res.json(response.data);

    } catch (error) {
        console.error(error);
        res.status(500).send('Server Error');
    }
};

exports.verifyOTP = async (req, res) => {
    const { user_id, otp, kycStatus } = req.body;

    try {
        const headers = await getApiHeaders();

        // Retrieve the OTP request from the database
        const otpRequest = await OtpRequest.findOne({ user: user_id });
        if (!otpRequest) {
            return res.status(400).send('OTP request not found');
        }

        // Decrypt the response to extract the reference ID
        const decryptedResponse = JSON.parse(decrypt(otpRequest.response));
        const ref_id = decryptedResponse.data?.ref_id;
        if (!ref_id) {
            return res.status(400).send('Reference ID not found in OTP request');
        }

        // Prepare the request payload
        const payload = {
            "@entity": "in.co.sandbox.kyc.aadhaar.okyc.request",
            ref_id,
            otp
        };

        // Make the API call to verify the OTP
        const response = await axios.post(
            `${process.env.API_BASE_URL}/kyc/aadhaar/okyc/otp/verify`,
            payload,
            { headers }
        );


        // Encrypt the OTP and response data
        const encryptedOtp = encrypt(otp);
        const encryptedResponse = encrypt(response.data);

        // Prepare the OTP verification data for database update
        const otpVerificationData = {
            user: user_id,
            ref_id: encrypt(ref_id),  // Encrypt the reference ID
            otp: encryptedOtp,  // Encrypt the OTP
            kycStatus,
            response: encryptedResponse  // Encrypt the response
        };

        // Update the OTP verification data in the database
        await OtpVerification.findOneAndUpdate(
            { user: user_id },
            otpVerificationData,
            { upsert: true, new: true }
        );

        const user = await User.findById(user_id);
        const notification = new Notification({
            userId: user_id,
            type: "kyc",
            title: "KYC Details Updated",
            message: `Your Aadhaar details are under review. You will be notified once it is verified.`,
        });
        await notification.save();

        // Respond with the API response data
        res.json(response.data);
    } catch (error) {
        console.error("Error in verifyOTP:", error.response?.data || error.message || error);

        if (error.response && error.response.data) {
            return res.status(error.response.status).json(error.response.data);
        } else {
            return res.status(500).send('Server Error');
        }
    }
};



exports.verifyIndividualPAN = async (req, res) => {
    const { user_id, pan, name_as_per_pan, date_of_birth, consent, reason ,kycStatus } = req.body;

    try {
        const headers = await getApiHeaders();
        const response = await axios.post(
            `${process.env.API_BASE_URL}/kyc/pan/verify`,
            {
                "@entity": "in.co.sandbox.kyc.pan_verification.request",
                pan,
                name_as_per_pan,
                date_of_birth,
                consent,
                reason
            },
            { headers }
        );

        // Encrypt the data and response
        const encryptedPan = encrypt(pan);
        const encryptedNameAsPerPan = encrypt(name_as_per_pan);
        const encryptedDateOfBirth = encrypt(date_of_birth);
        const encryptedResponse = encrypt(JSON.stringify(response.data));

        const panVerificationData = {
            user: user_id,
            pan: encryptedPan,
            name_as_per_pan: encryptedNameAsPerPan,
            date_of_birth: encryptedDateOfBirth,
            kycStatus,
            consent,
            reason,
            response: encryptedResponse
        };

        await Pan.findOneAndUpdate(
            { user: user_id },
            panVerificationData,
            { upsert: true, new: true }
        );

        const user = await User.findById(user_id);
        const notification = new Notification({
            userId: user_id,
            type: "kyc",
            title: "KYC Details Updated",
            message: `Your PAN details are under review. You will be notified once it is verified.`,
        });
        await notification.save();

        res.json(response.data);
    } catch (error) {
        console.error(error);
        res.status(500).send('Server Error');
    }
};

exports.verifyCompanyPAN = async (req, res) => {
    const { user_id, pan, name_as_per_pan, date_of_birth, consent, reason, kycStatus } = req.body;

    try {
        const headers = await getApiHeaders();
        const response = await axios.post(
            `${process.env.API_BASE_URL}/kyc/pan/verify`,
            {
                "@entity": "in.co.sandbox.kyc.pan_verification.request",
                pan,
                name_as_per_pan,
                date_of_birth,
                consent,
                reason
            },
            { headers }
        );

        // Encrypt the data and response
        const encryptedPan = encrypt(pan);
        const encryptedNameAsPerPan = encrypt(name_as_per_pan);
        const encryptedDateOfBirth = encrypt(date_of_birth);
        const encryptedResponse = encrypt(JSON.stringify(response.data));

        const panVerificationData = {
            user: user_id,
            pan: encryptedPan,
            name_as_per_pan: encryptedNameAsPerPan,
            date_of_birth: encryptedDateOfBirth,
            kycStatus,
            consent,
            reason,
            response: encryptedResponse
        };

        await Pan.findOneAndUpdate(
            { user: user_id },
            panVerificationData,
            { upsert: true, new: true }
        );

        const user = await User.findById(user_id);
        const notification = new Notification({
            userId: user_id,
            type: "kyc",
            title: "KYC Details Updated",
            message: `Your PAN details are under review. You will be notified once it is verified.`,
        });
        await notification.save();

        res.json(response.data);
    } catch (error) {
        console.error(error);
        res.status(500).send('Server Error');
    }
};

exports.verifyGSTIN = async (req, res) => {
    const { user_id, gstin, kycStatus } = req.body;

    try {
        const headers = await getApiHeaders();
        const response = await axios.post(
            `${process.env.API_BASE_URL}/gst/compliance/public/gstin/search`,
            { gstin },
            { headers }
        );

        // Encrypt the data and response
        const encryptedGstin = encrypt(gstin);
        const encryptedResponse = encrypt(JSON.stringify(response.data));

        const gstinVerificationData = {
            user: user_id,
            gstin: encryptedGstin,
            kycStatus,
            response: encryptedResponse
        };

        await Gst.findOneAndUpdate(
            { user: user_id },
            gstinVerificationData,
            { upsert: true, new: true }
        );

        const user = await User.findById(user_id);
        const notification = new Notification({
            userId: user_id,
            type: "kyc",
            title: "KYC Details Updated",
            message: `Your GSTIN details are under review. You will be notified once it is verified.`,
        });
        await notification.save();

        res.json(response.data);
    } catch (error) {
        console.error(error);
        res.status(500).send('Server Error');
    }
};

exports.verifyCIN = async (req, res) => {
    const { user_id, cin, consent, reason, kycStatus } = req.body;

    try {
        const headers = await getApiHeaders();
        const response = await axios.post(
            `${process.env.API_BASE_URL}/mca/company/master-data/search`,
            {
                "@entity": "in.co.sandbox.kyc.mca.master_data.request",
                id: cin,
                consent,
                reason
            },
            { headers }
        );

        // Encrypt the data and response
        const encryptedCin = encrypt(cin);
        const encryptedResponse = encrypt(JSON.stringify(response.data));

        const cinVerificationData = {
            user: user_id,
            cin: encryptedCin,
            consent,
            reason,
            kycStatus,
            response: encryptedResponse
        };

        await Cin.findOneAndUpdate(
            { user: user_id },
            cinVerificationData,
            { upsert: true, new: true }
        );

        const user = await User.findById(user_id);
        const notification = new Notification({
            userId: user_id,
            type: "kyc",
            title: "KYC Details Updated",
            message: `Your CIN details are under review. You will be notified once it is verified.`,
        });
        await notification.save();

        res.json(response.data);
    } catch (error) {
        console.error(error);
        res.status(500).send('Server Error');
    }
};

exports.verifyBankDetails = async (req, res) => {
    const { user_id, ifsc, account_number, kycStatus } = req.body;
    try {
        const headers = await getApiHeaders();
        const response = await axios.get(
            `${process.env.API_BASE_URL}/bank/${ifsc}/accounts/${account_number}/penniless-verify`,
            { headers }
        );

        // Encrypt the data and response
        const encryptedIfsc = encrypt(ifsc);
        const encryptedAccountNumber = encrypt(account_number);
        const encryptedResponse = encrypt(JSON.stringify(response.data));

        const bankDetailsVerificationData = {
            user: user_id,
            ifsc: encryptedIfsc,
            account_number: encryptedAccountNumber,
            kycStatus,
            response: encryptedResponse
        };

        await Bank.findOneAndUpdate(
            { user: user_id },
            bankDetailsVerificationData,
            { upsert: true, new: true }
        );

        const user = await User.findById(user_id);
        const notification = new Notification({
            userId: user_id,
            type: "kyc",
            title: "KYC Details Updated",
            message: `Your Bank details are under review. You will be notified once it is verified.`,
        });
        await notification.save();

        res.json(response.data);

    } catch (error) {
        console.error(error);
        res.status(500).send('Server Error');
    }
};

//get data
exports.getAadhaarData = async (req, res) => {
    const { user_id } = req.params;
    try {
        const otpRequest = await OtpRequest.findOne({ user: user_id });
        const otpVerification = await OtpVerification.findOne({ user: user_id });

        if (otpRequest) {
            otpRequest.aadhaar_number = decrypt(otpRequest.aadhaar_number);
            otpRequest.response = JSON.parse(decrypt(otpRequest.response));
        }
        if (otpVerification) {
            otpVerification.otp = decrypt(otpVerification.otp);
            otpVerification.response = JSON.parse(decrypt(otpVerification.response));
        }

        res.json({ otpRequest, otpVerification });
    } catch (error) {
        console.error(error);
        res.status(500).send('Server Error');
    }
};

exports.getPanData = async (req, res) => {
    const { user_id } = req.params;
    try {
        const pan = await Pan.findOne({ user: user_id });

        if (pan) {
            pan.pan = decrypt(pan.pan);
            pan.name_as_per_pan = decrypt(pan.name_as_per_pan);
            pan.date_of_birth = decrypt(pan.date_of_birth);
            pan.response = JSON.parse(decrypt(pan.response));
        }

        res.json(pan);
    } catch (error) {
        console.error(error);
        res.status(500).send('Server Error');
    }
};

exports.getGstData = async (req, res) => {
    const { user_id } = req.params;
    try {
        const gst = await Gst.findOne({ user: user_id });

        if (gst) {
            gst.gstin = decrypt(gst.gstin);
            gst.response = JSON.parse(decrypt(gst.response));
        }

        res.json(gst);
    } catch (error) {
        console.error(error);
        res.status(500).send('Server Error');
    }
};

exports.getCinData = async (req, res) => {
    const { user_id } = req.params;
    try {
        const cin = await Cin.findOne({ user: user_id });

        if (cin) {
            cin.cin = decrypt(cin.cin);
            cin.response = JSON.parse(decrypt(cin.response));
        }

        res.json(cin);
    } catch (error) {
        console.error(error);
        res.status(500).send('Server Error');
    }
};


exports.getDinData = async (req, res) => {
    const { user_id } = req.params;
    try {
        const din = await Din.findOne({ user: user_id });

        if (din) {
            din.din = decrypt(din.din);
            din.response = JSON.parse(decrypt(din.response));
        }

        res.json(din);
    } catch (error) {
        console.error(error);
        res.status(500).send('Server Error');
    }
};

exports.getBankData = async (req, res) => {
    const { user_id } = req.params;
    try {
        const bank = await Bank.findOne({ user: user_id });

        if (bank) {
            bank.ifsc = decrypt(bank.ifsc);
            bank.account_number = decrypt(bank.account_number);
            bank.response = JSON.parse(decrypt(bank.response));
        }

        res.json(bank);
    } catch (error) {
        console.error(error);
        res.status(500).send('Server Error');
    }
};

// update data 
exports.updateAadhaarKycStatus = async (req, res) => {
    const { user_id, status } = req.body;
    try {
        await OtpVerification.findOneAndUpdate(
            { user: user_id },
            { kycStatus: status },
            { upsert: false, new: true }
        );
        // Create a notification for KYC status change
        const user = await User.findById(user_id);
        const notification = new Notification({
            userId: user_id,
            type: "kyc",
            title: "Aadhaar Verified Successfully",
            message: "Your Aadhaar details are Verified",
        });
        await notification.save();
        res.status(200).send('Aadhaar KYC status updated successfully');
    } catch (error) {
        console.error(error);
        res.status(500).send('Server Error');
    }
};

exports.updatePanKycStatus = async (req, res) => {
    const { user_id, status } = req.body;
    try {
        await Pan.findOneAndUpdate(
            { user: user_id },
            { kycStatus: status },
            { upsert: false, new: true }
        );
        // Create a notification for KYC status change
        const user = await User.findById(user_id);
        const notification = new Notification({
            userId: user_id,
            type: "kyc",
            title: "PAN Verified Successfully",
            message: "Your PAN details are Verified",
        });
        await notification.save();
        res.status(200).send('PAN KYC status updated successfully');
    } catch (error) {
        console.error(error);
        res.status(500).send('Server Error');
    }
};

exports.updateGstKycStatus = async (req, res) => {
    const { user_id, status } = req.body;
    try {
        await Gst.findOneAndUpdate(
            { user: user_id },
            { kycStatus: status },
            { upsert: false, new: true }
        );
        // Create a notification for KYC status change
        const user = await User.findById(user_id);
        const notification = new Notification({
            userId: user_id,
            type: "kyc",
            title: "GSTIN Verified Successfully",
            message: "Your GSTIN details are Verified",
        });
        await notification.save();
        res.status(200).send('GSTIN KYC status updated successfully');
    } catch (error) {
        console.error(error);
        res.status(500).send('Server Error');
    }
};

exports.updateCinKycStatus = async (req, res) => {
    const { user_id, status } = req.body;
    try {
        await Cin.findOneAndUpdate(
            { user: user_id },
            { kycStatus: status },
            { upsert: false, new: true }
        );
        // Create a notification for KYC status change
        const user = await User.findById(user_id);
        const notification = new Notification({
            userId: user_id,
            type: "kyc",
            title: "CIN Verified Successfully",
            message: "Your CIN details are Verified",
        });
        await notification.save();
        res.status(200).send('CIN KYC status updated successfully');
    } catch (error) {
        console.error(error);
        res.status(500).send('Server Error');
    }
};

exports.updateBankKycStatus = async (req, res) => {
    const { user_id, status } = req.body;
    try {
        await Bank.findOneAndUpdate(
            { user: user_id },
            { kycStatus: status },
            { upsert: false, new: true }
        );
        // Create a notification for KYC status change
        const user = await User.findById(user_id);
        const notification = new Notification({
            userId: user_id,
            type: "kyc",
            title: "Bank Account Verified Successfully",
            message: "Your Bank details are Verified",
        });
        await notification.save();
        res.status(200).send('Bank KYC status updated successfully');
    } catch (error) {
        console.error(error);
        res.status(500).send('Server Error');
    }
};

// add remarks

exports.updateAadhaarRemark = async (req, res) => {
    const { user_id, remarks } = req.body;
    try {
        await OtpVerification.deleteOne({ user: user_id });
        await OtpRequest.deleteOne({ user: user_id });

        const otpVerification = new OtpVerification({ user: user_id, remarks, kycStatus: 'INCOMPLETE' });
        await otpVerification.save();

        await User.findByIdAndUpdate(user_id, { kycStatus: 'NOT VERIFIED' });

        const user = await User.findById(user_id);
        const notification = new Notification({
            userId: user_id,
            type: "kyc",
            title: "Update Aadhaar Details",
            message: `Remarks: ${remarks}. Please enter Aadhaar details.`,
        });
        await notification.save();

        res.status(200).send('Aadhaar remarks updated successfully');
    } catch (error) {
        console.error(error);
        res.status(500).send('Server Error');
    }
};

exports.updatePanRemark = async (req, res) => {
    const { user_id, remarks } = req.body;
    try {
        await Pan.deleteOne({ user: user_id });

        const pan = new Pan({ user: user_id, remarks, kycStatus: 'INCOMPLETE' });
        await pan.save();

        await User.findByIdAndUpdate(user_id, { kycStatus: 'NOT VERIFIED' });

        const user = await User.findById(user_id);
        const notification = new Notification({
            userId: user_id,
            type: "kyc",
            title: "Update PAN Details",
            message: `Remarks: ${remarks}. Please enter PAN details.`,
        });
        await notification.save();

        res.status(200).send('PAN remarks updated successfully');
    } catch (error) {
        console.error(error);
        res.status(500).send('Server Error');
    }
};

exports.updateGstRemark = async (req, res) => {
    const { user_id, remarks } = req.body;
    try {
        await Gst.deleteOne({ user: user_id });

        const gst = new Gst({ user: user_id, remarks, kycStatus: 'INCOMPLETE' });
        await gst.save();

        await User.findByIdAndUpdate(user_id, { kycStatus: 'NOT VERIFIED' });

        // Create a notification for KYC status change
        const user = await User.findById(user_id);
        const notification = new Notification({
            userId: user_id,
            type: "kyc",
            title: "Update GSTIN",
            message: `Remarks: ${remarks}. Please enter GSTIN.`,
        });
        await notification.save();

        res.status(200).send('GSTIN remarks updated successfully');
    } catch (error) {
        console.error(error);
        res.status(500).send('Server Error');
    }
};

exports.updateCinRemark = async (req, res) => {
    const { user_id, remarks } = req.body;
    try {
        await Cin.deleteOne({ user: user_id });

        const cin = new Cin({ user: user_id, remarks, kycStatus: 'INCOMPLETE' });
        await cin.save();

        await User.findByIdAndUpdate(user_id, { kycStatus: 'NOT VERIFIED' });

        const user = await User.findById(user_id);
        const notification = new Notification({
            userId: user_id,
            type: "kyc",
            title: "Update CIN",
            message: `Remarks: ${remarks}. Please enter CIN.`,
        });
        await notification.save();

        res.status(200).send('CIN remarks updated successfully');
    } catch (error) {
        console.error(error);
        res.status(500).send('Server Error');
    }
};

exports.updateBankRemark = async (req, res) => {
    const { user_id, remarks } = req.body;
    try {
        await Bank.deleteOne({ user: user_id });

        const bank = new Bank({ user: user_id, remarks, kycStatus: 'INCOMPLETE' });
        await bank.save();

        await User.findByIdAndUpdate(user_id, { kycStatus: 'NOT VERIFIED' });

        const user = await User.findById(user_id);
        const notification = new Notification({
            userId: user_id,
            type: "kyc",
            title: "Update Bank Details",
            message: `Remarks: ${remarks}. Please enter Bank details.`,
        });
        await notification.save();

        res.status(200).send('Bank remarks updated successfully');
    } catch (error) {
        console.error(error);
        res.status(500).send('Server Error');
    }
};

exports.resetKycData = async (req, res) => {
    const { user_id } = req.body;

    try {
        // Delete KYC data from all relevant collections
        await OtpRequest.deleteOne({ user: user_id });
        await OtpVerification.deleteOne({ user: user_id });
        await Pan.deleteOne({ user: user_id });
        await Gst.deleteOne({ user: user_id });
        await Cin.deleteOne({ user: user_id });

        await Bank.deleteOne({ user: user_id });

        // Add remarks and kycStatus: INCOMPLETE for each collection
        const remarks = 'Please fill the details';
        
        const otpVerification = new OtpVerification({ user: user_id, remarks, kycStatus: 'INCOMPLETE' });
        await otpVerification.save();

        const pan = new Pan({ user: user_id, remarks, kycStatus: 'INCOMPLETE' });
        await pan.save();

        const gst = new Gst({ user: user_id, remarks, kycStatus: 'INCOMPLETE' });
        await gst.save();

        const cin = new Cin({ user: user_id, remarks, kycStatus: 'INCOMPLETE' });
        await cin.save();


        const bank = new Bank({ user: user_id, remarks, kycStatus: 'INCOMPLETE' });
        await bank.save();

        // Update the user's kycStatus to NOT VERIFIED
        await User.findByIdAndUpdate(user_id, { kycStatus: 'NOT VERIFIED' });

         // Create a notification for KYC data reset
         const user = await User.findById(user_id);
         const notification = new Notification({
             userId: user_id,
             type: "kyc",
             title: "KYC Updated",
             message: "Your KYC data has been reset. Please submit your details.",
         });
         await notification.save();

        res.status(200).send('All KYC data reset successfully');
    } catch (error) {
        console.error(error);
        res.status(500).send('Server Error');
    }
};
