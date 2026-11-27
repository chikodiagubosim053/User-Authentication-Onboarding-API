const userModel = require('../models/user.js');
const bcrypt = require('bcrypt');
const sendEmail = require('../utils/email.js');
const otp_generator = require('otp-generator');
const jwt = require('jsonwebtoken');

exports.register = async (req, res) => {
    try {
        const { firstName, lastName, email, password, confirmPassword } = req.body;
        if (password !== confirmPassword) {
            return res.status(400).json({
                message: "Passwords do not Match"
            })
        }

        const user = await userModel.findOne({email: email.toLowerCase()});

        if (user) {
            return res.status(400).json({
                message: `User with Email: ${email} already exist`
            })

            
        }
        const saltedRounds = await bcrypt.genSalt(10)
        const hashedPassword = await bcrypt.hash(password, saltedRounds)

        const emailVerificationCode = otp_generator.generate(6, {lowerCaseAlphabets: false, upperCaseAlphabets: false, specialChars: false})

        const data = {
            firstName,
            lastName,
            email: email.toLowerCase(),
            password: hashedPassword,
            emailVerificationCode,
            emailVerificationExpires: Date.now() + 10 * 60 * 1000,
            isVerified: false
        }


        const newUser = await userModel.create(data);

        const emailContent = {
            name: newUser.firstName,
            email: newUser.email,
            subject: 'Welcome to Dream Island',
            htmlContent: `htmlContent":"<html><head></head><body><p>Hello, ${newUser.firstName}</p>We are thrilled to have you onboard, Please use the OTP below to verify your account. <br>${emailVerificationCode} </p></body></html>`
        }

        await sendEmail(emailContent)

        res.status(201).json({
            message: 'Account Created Successfully, Verification code sent to your email',
            data: {
                id: newUser._id,
                email: newUser.email,
                isVerified: newUser.isVerified
            }
        })

    } catch (error) {
        res.status(500).json({
            message: error.message
        })
    }
}

exports.verifyEmail = async (req, res) => {
    try {
        const { email, emailVerificationCode } = req.body;
        if (!email || !emailVerificationCode) {
            return res.status(400).json({
                message: "Email and Verification Code are required"
            })
        }
        const user = await userModel.findOne({ email: email.toLowerCase() })
        if (!user) {
            return res.status(400).json({
                meessage: 'No account found with this email'
            })
        }

        if (user.isVerified) {
            return res.status(400).json({
                meessage: 'Email account already verified, Please Login'
            })
        }

        if (user.emailVerificationCode !== emailVerificationCode) {
            return res.status(400).json({
                message: 'Invalid Email verification Code'
            })
        }
        if (Date.now() > user.emailVerificationExpires) {
            return res.status(410).json({
                meessage: 'Email Verification Code has expired, please request a new one'
            })
        }
        user.isVerified = true;
        user.status = "Active";
        user.emailVerificationCode = null,
        user.emailVerificationExpires = null

        await user.save()

        res.status(200).json({
            message: 'Account Verified Successfully',
            data: {
                _id: user._id,
                email: user.email,
                isVerified: user.isVerified,
                status: user.status
            }
        })
    } catch (error) {
        res.status(500).json({
            message: error.message
        })
    }
}


exports.login = async (req, res) => {
    try {
        const { email, password } = req.body
        const user = await userModel.findOne({email: email.toLowerCase()})
        if (!user) {
            return res.status(401).json({
                message: "Invalid email or password"
            })
        } 

        const isPasswordCorrect = await bcrypt.compare(password, newUser.password)
        if (!isPasswordCorrect) {
            return res.status(401).json({
                message: "Invalid email or password"
            })
        }

        if (!newUser.isVerified) {
            return res.status(403).json({
                message: "Email not Verified, please check your email for the OTP to verify your account."
            })
        }

        const token = await jwt.sign({
            id: user._id,
            email: newUser.email
        }, process.env.JWT_SECRET, {expiresIn: "30 minutes"})

        res.status(200).json({
            message: "Login Successful",
            data: {
                token,
                user: {
                    id: user._id,
                    FirstName: user.firstName,
                    lastName: user.lastName,
                    email: user.email,
                    isVerified: user.isVerified
                }
            }
        })

    } catch (error) {
        res.status(500).json({
            message: error.message
        })
    }
}


exports.forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;
        const user = await userModel.findOne({ email: email.toLowerCase()})
        if (!user) {
            return res.status(200).json({
                meessage: 'If an account with that email exist, a password reset code has been sent'
            })
        }

        const passwordResetCode = otp_generator.generate(6, {upperCaseAlphabets: false, lowerCaseAlphabets: false, specialChars: false});

        const emailContent = {
            subject: 'Password Reset',
            email: user.email,
            name: user.firstName,
            htmlContent: `htmlContent":"<html><head></head><body><p>Hello, ${user.firstName}</p>Your password reset was initialized, below is your Password Reset Code. If you did not initialize this request, please ignore. <br>${passwordResetCode}, expires in 10 minutes. </p></body></html>`
        }

        user.passwordResetCode = passwordResetCode;
        user.passwordResetExpires = Date.now() + 10 * 60 * 1000;
        await sendEmail({emailContent})
        await user.save()


        res.status(200).json({
            message: 'If an account with that eemail exist, a password reset code has been sent'
        })
    } catch (error) {
        res.status(500).json({
            message: error.message
        })
    }
}

exports.resetPassword = async (req, res) => {
    try {
        const { email, passwordResetCode, newPassword, confirmPassword } = req.body
        const user = await userModel.findOne({email: email.toLowerCase()})
        if (user == null) {
            return res.status(404).json({
                message: "User not found"
            })
        }

        if (user.passwordResetCode || user.passwordResetExpires !== passwordResetCode) {
            return res.status(401).json({
                message: "Invalid or already used reset code, Please request a new one"
            })
        }

        if (user.passwordResetCode !== passwordResetCode) {
            return res.status(401).json({
                message: "Invalid password reset code"
            })
        }

        if (Date.now() > user.passwordResetExpires) {
            user.passwordResetCode = null;
            user.passwordResetExpires = null;
            await user.save();
            return res.status(410).json({
                message: "Reset code has expired, please request a new one"
            })
        }

        if (newPassword !== confirmPassword) {
            return res.status(400).json({
                message: "Confirm Password does not Match"
            })
        }

        const saltedRounds = await bcrypt.genSalt(10)
        const hashedPassword = await bcrypt.hash(newPassword, saltedRounds)
        user.password = hashedPassword
        user.passwordResetCode = null
        user.passwordResetExpires = null
        await user.save()

        res.status(200).json({
            message: 'Password changed Successfully'
        })
    } catch (error) {
        res.status(500).json({
            message: error.message
        })
    }
}


exports.onboarding = async (req, res) => {
    try {
        const userId = req.user.id;
        const { phoneNumber, gender, dateOfBirth } = req.body;
        const file = req.file
        const user = await userModel.findById(userId);

        if (!user) {
            if (file) {
                fs.unlinkSync(file.path)
            }
            return res.status(404).json({
                message: "User not found"
            })
        }

        const profilePictureUrl = user.profilePicture
        if (req.file) {
        const result = await cloudinary.uploader.upload(req.file.path)
                data.profilePicture = {
                profilePictureUrl: result.secure_url,
                profilePictureId: result.public_id
        }
    }

        user.phoneNumber = phoneNumber;
        user.gender = gender;
        user.dateOfBirth = dateOfBirth;
        if (profilePictureUrl){
            user.profilePicture = profilePictureUrl
        }

        user.isOnboarded = true;
        if (user.status == Inactive) {
            user.status == Active
        }

        await user.save()

        res.status(200).json({
            message: 'Onboarding completed successfully',
            data: {
                id: user._id,
                firstName: user.firstName,
                lastName: user.lastName,
                email: user.email,
                phoneNumber: user.phoneNumber,
                gender: user.gender,
                dateOfBirth: user.dateOfBirth,
                profilePicture: user.profilePicture,
                isOnboarded: user.isOnboarded,
                status: user.status
            }
        })
    } catch (error) {
        res.status(500).json({
            message: error.message
        })
    }
}


exports.getAuthenticatedUser = async (req, res) => {
    try {
        const { id } = req.user;
        const user = await userModel.findById(id);

        if (!user) {
            return res.status(404).json({
                message: 'User not Found'
            });
        }

        return res.status(200).json({ 
            message: 'Authenticated User Profile Retrieved Successfully',
            data: {
                id: user._id,
                firstName: user.firstName,
                lastName: user.lastName,
                email: user.email,
                isVerified: user.isVerified,
                phoneNumber: user.phoneNumber,
                gender: user.gender,
                dateOfBirth: user.dateOfBirth,
                profilePicture: user.profilePicture,
                isOnboarded: user.isOnboarded,
                createdAt: user.createdAt
            }
        })
    } catch (error) {
        res.status(500).json({
            message: error.message
        })
    }
}


exports.getUserProfile =  async (req, res) => {
    try {
        const user = await userModel.findById(req.user._id).select("-passwor, -emailVerificationCode, -emailVerificationExpires, -passwordResetCode, -passwordResetExpires");

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            })
        }

        return res.status(200).json({
            message: "Profile Retrieved Successfully",
            data: {
                id: user._id,
                firstName: user.firstName,
                lastName: user.lastName,
                email: user.email,
                phoneNumber: user.phoneNumber,
                gender: user.gender,
                dateOfBirth: user.dateOfBirth,
                profilePicture: user.profilePicture,
                status: user.status,
                isVerified: user.isVerified,
                isOnboarded: user.isOnboarded,
                createdAt: user.createdAt
            }
        })
    } catch (error) {
        res.status(500).json({
            message: error.message
        })
    }
}


