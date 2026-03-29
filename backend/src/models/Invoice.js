module.exports = (sequelize, DataTypes) => {
  const Invoice = sequelize.define(
    'Invoice',
    {
        id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      
      customerId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      

      invoiceNo: {
        type: DataTypes.STRING,
        allowNull: false,
      },

    
    Totalprice: {
    type: DataTypes.DECIMAL(10,2),
    allowNull: false,
    defaultValue: 0.00,
},

     
    },
    {
      tableName: 'invoices',
      timestamps: true,
      paranoid: true 
    }
  );

  return Invoice;
};


