const express= require("express");
const router = express.Router();
const customerController= require("../controllers/customer.controller")


router.post("/register",customerController.registerCustomer);
router.get("/customers",customerController.getCustomer);
router.get("/customers/by-mobile", customerController.getCustomerByMobile);
router.put("/customers/:id",customerController.updateCustomer);
// router.delete("/customers/:id",customerController.deleteCustomer);


module.exports=router;