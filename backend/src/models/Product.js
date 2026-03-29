const { Model} = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class Product extends Model {
    //  Calculate item total before GST
    calculateTotal() {
      return parseFloat((this.Rate * this.quantity).toFixed(2));
    }

    //  Calculate GST amount
    calculateGSTAmount() {
      const total = this.calculateTotal();
      return parseFloat((total * (this.gstSlab / 100)).toFixed(2));
    }

    //  Calculate total with GST
    calculateTotalWithGST() {
      const total = this.calculateTotal();
      const gstAmount = this.calculateGSTAmount();
      return parseFloat((total + gstAmount).toFixed(2));
    }

    //  Update calculated fields
    updateCalculations() {
      this.Total = this.calculateTotal();
      this.totalWithGST = this.calculateTotalWithGST();
    }
  }
    Product.init(
    {
        id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      
      invoiceId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      

      
     Product: {
        type: DataTypes.STRING,
         allowNull: false,
      },

     Rate: {
        type: DataTypes.DECIMAL(10,2),
        allowNull: false,
        validate:{
            isDecimal:true,
        },
      },

     quantity: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
          isInt: true,
          min: 1,
        },
      },

     Total:{
        type:DataTypes.DECIMAL(10, 2),
        allowNull: false,
        validate:{
           isDecimal: true,
        },
      },
      gstSlab:{
        type:DataTypes.INTEGER,
        allowNull: false,
        validate:{
            isIn:[[5, 12, 18, 28]],
        },
    },
    totalWithGST: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: false,
            defaultValue: 0.00,
            comment: 'Total including GST',
        },
    },
   

    
     
    
    {
      sequelize,
      modelName: 'Product',
      tableName: 'products',
      hooks:{
        beforeValidate: (item) => {
                // Auto-calculate totals before validation
                item.updateCalculations();
            },
            beforeCreate: (item) => {
                // Ensure calculations are up to date
                item.updateCalculations();
            },
            beforeUpdate: (item) => {
                // Recalculate if rate, qty, or gst changed
                if (item.changed('rate') || item.changed('qty') || item.changed('gst')) {
                    item.updateCalculations();
                }
            },

      }
    }
  );

  return Product;
};





