const crudService = require('./services/crud.service');
const bookingService = require('./services/booking.service');
const socialService = require('./services/social.service');
const adminService = require('./services/admin.service');

module.exports = {
  ...crudService,
  ...bookingService,
  ...socialService,
  ...adminService
};
