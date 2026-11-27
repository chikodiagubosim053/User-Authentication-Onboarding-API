const router = require('express').Router();
const { authenticate } = require('../middlewares/authorization');

const { register, verifyEmail, login, forgotPassword, resetPassword, onboarding, getProfile, getUserProfile } = require('../controller/userController');

const { registerValidation, verifyEmailValidation, loginValidation, forgotPasswordValidation, resetPasswordValidation, onboardingValidation } = require('../middlewares/userValidation');

const upload = require('../middlewares/multer'); 

router.post('/register', registerValidation, register);
router.post('/verify-email', verifyEmailValidation, verifyEmail);
router.post('/login', loginValidation, login);
router.post('/forgot-password', forgotPasswordValidation, forgotPassword);
router.post('/reset-password', resetPasswordValidation, resetPassword);
// router.get('/authUser', authenticate, getAuthenticatedUser);
router.patch('/onboarding', authenticate, upload.single('profilePicture'), onboardingValidation, onboarding);
router.get('/user-profile', authenticate, getUserProfile);

module.exports = router

