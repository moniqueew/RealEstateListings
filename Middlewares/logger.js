export function logger(req,res,next){
    const startedAt = performance.now();

    res.on('finish', () => {
        const duration = (performance.now() - startedAt).toFixed(1);
        
        console.log(
            `${req.method} ${req.originalUrl} ${res.statusCode} ${duration}ms`
        );
    });
    next();
}
