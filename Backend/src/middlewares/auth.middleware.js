const jwt = require('jsonwebtoken');

const protectRoute = (req,res,next)=>{

    try {
        const token = req.headers.authorization?.split(' ')[1];
        if (!token) {
            return res.json({
                message: "TOKEN NOT FOUND"
            })
        }
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        next()
        
    } catch (error) {
        res.json({
            message: "Invalid Token",
            error: error.message
        })
        
    }
}

module.exports = protectRoute
