const { Customer, Invoice,Product } = require("../models");


// ✅ CREATE CUSTOMER
exports.registerCustomer = async (req, res) => {
  try {
    const { name, address, gstNumber, mobile } = req.body;
    
    const existingCustomer = await Customer.findByMobile(mobile);

    if (existingCustomer) {
        return res.status(409).json({
            success: false,
            message: 'Customer with this mobile number already exists',
            data: existingCustomer,
        });
    }
    //create new customer

    const customer = await Customer.create({
      name,
      address,
      gstNumber,
      mobile,
    });

    res.status(201).json({
      message: "Customer created successfully",
      data: customer,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ✅ GET ALL CUSTOMERS (with invoices)
exports.getCustomer = async (req, res) => {
  try {
    const customers = await Customer.findAll({
      include: [
        {
          model: Invoice,
          as: "invoices",
        },
      ],
    });

    res.status(200).json(customers);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

//bymobile
 exports.getCustomerByMobile = async (req, res) => {
  try {
    const {mobile}=req.query;

    if (!mobile){
      return res.status(400).json({
        massage:"mobile number required"
      });
    }



    const customers = await Customer.findOne({
      where:{mobile},
      include: [
        {
          model: Invoice,
          as: "invoices",
          include :[
            {
              model:Product,
              as:"products"
            }
          ]
        },
      ],
    });
    if (!customers){
      return res.status(404).json({
        massage:"Customer not found"
      });
    }

    res.status(200).json({
      succcess:true,
      data:customers
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};


//  UPDATE CUSTOMER
exports.updateCustomer = async (req, res) => {
  try {
    const { id } = req.params;

    const customer = await Customer.findByPk(id);
    if (!customer) {
      return res.status(404).json({ error: "Customer not found" });
    }

    await customer.update(req.body);

    res.status(200).json({
      message: "Customer updated successfully",
      data: customer,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

//  DELETE CUSTOMER (Invoices auto deleted)
// exports.deleteCustomer = async (req, res) => {
//   try {
//     const { id } = req.params;

//     const customer = await Customer.findByPk(id);
//     if (!customer) {
//       return res.status(404).json({ error: "Customer not found" });
//     }

//     await customer.destroy();

//     res.status(200).json({ message: "Customer deleted successfully" });
//   } catch (error) {
//     res.status(500).json({ error: error.message });
//   }
// };

