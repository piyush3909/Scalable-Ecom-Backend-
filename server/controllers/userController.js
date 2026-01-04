
const User = require('../models/userModel');
const catchAsync = require('../utils/catchAsync');
const AppError = require('../utils/AppError');

//  FOR USERS: Update their own profile data (name, email, phone)
exports.updateMe = catchAsync(async (req, res, next) => {
    // Create error if user POSTs password data
    if (req.body.password || req.body.passwordConfirm) {
        return next(new AppError('This route is not for password updates. Please use /updateMyPassword.', 400));
    }

    // Filter out unwanted fields that are not allowed to be updated (like role)
    const filteredBody = {};
    const allowedFields = ['name', 'email', 'phone'];
    Object.keys(req.body).forEach(el => {
        if (allowedFields.includes(el)) filteredBody[el] = req.body[el];
    });

    // Update user document
    const updatedUser = await User.findByIdAndUpdate(req.user.id, filteredBody, {
        new: true,
        runValidators: true
    });

    res.status(200).json({
        status: 'success',
        data: { user: updatedUser }
    });
});

//  FOR USERS: Deactivate their own account
exports.deleteMe = catchAsync(async (req, res, next) => {
    await User.findByIdAndUpdate(req.user.id, { active: false });

    res.status(204).json({
        status: 'success',
        data: null
    });
});

//  FOR ADMINS: Get all users in the system
exports.getAllUsers = catchAsync(async (req, res, next) => {
    const users = await User.find();

    res.status(200).json({
        status: 'success',
        results: users.length,
        data: { users }
    });
});

//  FOR ADMINS: Change a user's role or status
exports.updateUser = catchAsync(async (req, res, next) => {
    // Allow only specific fields
    const allowedFields = ['role', 'active'];

    const filteredBody = {};
    Object.keys(req.body).forEach(key => {
        if (allowedFields.includes(key)) {
            filteredBody[key] = req.body[key];
        }
    });

    // Update user
    const user = await User.findByIdAndUpdate(
        req.params.id,
        filteredBody,
        {
            new: true,
            runValidators: true
        }
    );

    if (!user) {
        return next(new AppError('No user found with that ID', 404));
    }

    res.status(200).json({
        status: 'success',
        data: { user }
    });
});


// This function simply sends back the user data already attached to the request by the protect middleware
exports.getMe = (req, res, next) => {
    console.log('--- Auth Handshake: /me endpoint hit by user:', req.user.email);
    res.status(200).json({
        status: 'success',
        data: {
            user: req.user
        }
    });
};