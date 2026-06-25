const jwt = require('jsonwebtoken')

function isVerified(req,res,next){

    const authHeader = req.headers.authorization;

    if(!authHeader){
        return res.status(401).json({
            message:'No token Provided'
        })
    }
    const token = authHeader.split(' ')[1]

    try{
        const decode = jwt.verify(token, process.env.JWT_SECRET)
        req.user = decode;
        next();
    }
    catch(err){
        return res.status(401).json({
            message:'Expired or Invalid Token'
        })
    }
}

module.exports = isVerified