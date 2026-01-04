const User = require('../models/userModel');
const catchAsync = require('../utils/catchAsync');
const AppError = require('../utils/AppError');
const { signToken, signRefreshToken } = require('../utils/tokenUtils');
const jwt = require('jsonwebtoken');
const sendEmail = require('../utils/email')
const crypto = require('crypto')

exports.forgotPassword = catchAsync(async (req, res, next) => {
    // Get user based on POSTed email
    const user = await User.findOne({ email: req.body.email });
    if (!user) {
        return next(new AppError('There is no user with that email address.', 404));
    }

    // Generate the random reset token 
    const resetToken = user.createPasswordResetToken();
    await user.save({ validateBeforeSave: false }); // We save without validating the whole schema

    // Send it to user's email
    const resetURL = `${req.protocol}://${req.get('host')}/api/v1/users/resetPassword/${resetToken}`;
    
    const message = `Forgot your password? Submit a PATCH request with your new password and passwordConfirm to: ${resetURL}.\nIf you didn't forget your password, please ignore this email!`;

    try {
        await sendEmail({
            email: user.email,
            subject: 'Your password reset token (valid for 10 min)',
            message
        });

        res.status(200).json({
            status: 'success',
            message: 'Token sent to email!'
        });
    } catch (err) {
        // If email fails, reset the token fields in DB
        user.passwordResetToken = undefined;
        user.passwordResetExpires = undefined;
        await user.save({ validateBeforeSave: false });

        return next(new AppError('There was an error sending the email. Try again later!', 500));
    }
})


exports.resetPassword = catchAsync(async (req, res, next) => {
  const token = req.params.token || req.body.token;

  if (!token) {
    return next(new AppError("Reset token is required", 400));
  }

  const hashedToken = crypto
    .createHash("sha256")
    .update(token)
    .digest("hex");

  const user = await User.findOne({
    passwordResetToken: hashedToken,
    passwordResetExpires: { $gt: Date.now() }
  });

  if (!user) {
    return next(new AppError("Token is invalid or expired", 400));
  }

  user.password = req.body.password;
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;
  await user.save();

  res.status(200).json({
    status: "success",
    message: "Password reset successful"
  });
});


exports.updatePassword = catchAsync(async (req, res, next) => {

    const user = await User.findById(req.user.id).select('+password');

    if (!(await user.correctPassword(req.body.passwordCurrent, user.password))) {
        return next(new AppError('Your current password is wrong.', 401));
    }

    user.password = req.body.password;
    user.passwordConfirm = req.body.passwordConfirm;
    await user.save();

    const token = signToken(user._id);
    res.status(200).json({
        status: 'success',
        token
    });
});

exports.signup = catchAsync(async (req, res, next) => {
    const newUser = await User.create({
        name: req.body.name,
        email: req.body.email,
        password: req.body.password,
        phone: req.body.phone,
        role: req.body.role
    });

    // Create tokens
    const accessToken = signToken(newUser._id, newUser.role);
    const refreshToken = signRefreshToken(newUser._id);

    // Save refresh token in DB
    newUser.refreshToken = refreshToken;
    await newUser.save({ validateBeforeSave: false });

    // Hide password from output
    newUser.password = undefined;

    res.status(201).json({
        status: 'success',
        accessToken,
        refreshToken,
        data: { user: newUser }
    });
});

exports.login = catchAsync(async (req, res, next) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return next(new AppError('Please provide email and password!', 400));
    }

    //  Check if user exists & password is correct
    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.correctPassword(password, user.password))) {
        return next(new AppError('Incorrect email or password', 401));
    }

    // Generate tokens
    const accessToken = signToken(user._id, user.role);
    const refreshToken = signRefreshToken(user._id);

    // Update refresh token in DB
    user.refreshToken = refreshToken;
    await user.save({ validateBeforeSave: false });

    res.status(200).json({
        status: 'success',
        accessToken,
        refreshToken
    });
});

exports.logout = catchAsync(async (req, res, next) => {
    // Get the user from the 'protect' middleware (logout must be protected)
    const user = await User.findById(req.user.id);

    // Remove refresh token from database
    user.refreshToken = undefined;
    await user.save({ validateBeforeSave: false });

    // Send response
    res.status(200).json({
        status: 'success',
        message: 'Logged out successfully'
    });
});

exports.refresh = catchAsync(async (req, res, next) => {
    const { refreshToken } = req.body;
    if (!refreshToken) return next(new AppError('Refresh token required', 400));

    // Verify token
    const decoded = jwt.verify(refreshToken, process.env.REFRESH_SECRET);

    // Check if user still exists and token matches DB
    const user = await User.findById(decoded.id);
    if (!user || user.refreshToken !== refreshToken) {
        return next(new AppError('Invalid refresh token', 403));
    }

    // Issue new access token
    const newAccessToken = signToken(user._id, user.role);

    res.status(200).json({ 
        status: 'success', 
        accessToken: newAccessToken 
    });
});