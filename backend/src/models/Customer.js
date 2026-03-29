module.exports = (sequelize, DataTypes) => {
  const Customer = sequelize.define(
    'Customer',
    {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
      },
      

      name: {
        type: DataTypes.STRING,
        allowNull: false
      },

     address: {
        type: DataTypes.STRING,
        allowNull: false
      },

      gstNumber: {
        type: DataTypes.STRING,
        unique: true,
        allowNull: false
      },

     mobile: {
        type: DataTypes.STRING,
        unique: true,
        allowNull: false
      },

      
    },
    {
      tableName: 'customers'
    }
  );

  return Customer;
};
