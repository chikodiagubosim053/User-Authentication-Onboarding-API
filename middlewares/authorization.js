const jwt = require('jsonwebtoken');
const userModel = require('../models/user')



exports.authenticate = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                message: "Authentication Failed: No token provided"
            })
        }
        
        const token = authHeader.slit(' ')[1]

        if (!token) {
            return res.status(401).json({
                message: "Authentication Failed: Missing token"
            })
        }

        const decodedToken = await jwt.verify(token, process.env.JWT_SECRET)
        if (error.name == 'TokenExpiredError') {
            return res.status(401).json({
                message: "Authentication Failed: Token has expired"
            })
        }
        
        const user = await userModel.findById(decodedToken.id)
        if (!user) {
            return res.status(401).json({
                message: "Authentication Failed: User not Found"
            })
        }

        if (user.status === 'Suspended' || user.status === 'Deleted') {
            return res.status(401).json({
                message: "Account is Suspended or Deleted"
            })
        }

        req.user = user;
        req.userId = user._id;

        next()
    } catch (error) {
        res.status(500).json({
            message: error.message
        })
    }
}