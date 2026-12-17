function validation(req, res,next) {
  if (req.token) {
    console.log("authenticate");
    next()
    return
  }
}

module.exports=validation