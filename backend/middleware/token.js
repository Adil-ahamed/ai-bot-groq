function Token(req, res, next) {
  console.log("cteating token");
  req.token = Token;
  next();
}
module.exports=Token