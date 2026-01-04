// this is where all the errors are sent and are formatted for d usr

module.exports = (err,req,res,next) => {
    err.statusCode = err.statusCode || 500;
    err.status = err.status || 'error';

    res.status(err.statusCode).json({
        status: err.status,
        messgae: err.messgae,
        stack: err.stack,
        error:err
    })
}