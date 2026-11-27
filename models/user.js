const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({

    firstName: {
        type: String,
        required: true
    },

    lastName: {
        type: String,
        required: true
    },

    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true
    },

    password: {
        type: String,
        required: true,
        select: false
    },

    // confirmPassword: {
    //     type: String,
    //     select: false
    // },

    isVerified: {
        type: Boolean,
        default: false
    },

    emailVerificationCode: {
        type: String,
        select: false
    },

    emailVerificationExpires: {
        type: Date,
        select: false
    },
    passwordResetCode: {
        type: String,
        select: false
    },
    passwordResetExpires: {
        type: Date,
        select: false
    },
    status: {
        type: String,
        enum: ['Active', 'Inactive', 'Suspended', 'Deleted'],
        default: 'Inactive'
    },
    phoneNumber: {
        type: String
    },

    gender: {
        type: String,
        enum: ['Male', 'Female'],
        default: null
    },

    dateOfBirth: {
        type: Date,
        default: null
    },

    profilePicture: {
        type: String,
        default: null
    },

    isOnboarded: {
        type: Boolean,
        default: false
    }

}, { timestamps: true });

const userModel = mongoose.model('User', userSchema);

module.exports = userModel;