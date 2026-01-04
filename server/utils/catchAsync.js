
//this is called global async wrapper. We will use this so that we don't have to write try-catch block each time inside controllers

module.exports = (fn) =>{
    return (req,res,next) => {
        fn(req,res,next).catch(next)
    }
}