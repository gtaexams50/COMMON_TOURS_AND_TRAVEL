import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { connectDatabase } from '../config/database.js';
import { leadService } from '../services/lead.service.js';
import { Lead } from '../models/lead.model.js';
import '../models/vendor.model.js';
import { userRepository } from '../repositories/user.repository.js';

dotenv.config({ path: './.env' });

async function run() {
  await connectDatabase();
  console.log('Successfully connected to MongoDB');

  // Find or create a user for performedBy
  let user = await userRepository.findDeveloper();
  if (!user) {
    user = await mongoose.model('User').findOne({});
  }
  const userId = user?._id;
  console.log('Using Admin/User ID:', userId);

  // 1. Create a dummy Lead
  const leadData = {
    name: 'Verification Traveler',
    phone: '9999999999',
    destination: 'Test Destination',
    packagePrice: 50000,
    advanceAmount: 10000,
    numberOfAdults: 2,
    numberOfDays: 5,
  };
  
  console.log('\n--- Creating test lead ---');
  let lead = await leadService.createLead(leadData, userId);
  console.log('Created Lead remainingAmount:', lead.remainingAmount); // Should be 40000
  console.log('Created Lead clientDirectPaid:', lead.clientDirectPaid); // Should be 0
  console.log('Created Lead totalPaidByClient:', lead.totalPaidByClient); // Should be 10000

  // 2. Add an Itinerary Day
  console.log('\n--- Adding Itinerary Day ---');
  lead = await leadService.addItineraryDay(lead.id, { title: 'Day 1: Arrival' }, userId);
  const dayId = lead.itinerary[0]._id;

  // 3. Add a CAB Partner Component
  console.log('\n--- Adding Cab Component ---');
  const componentData = {
    type: 'CAB',
    title: 'Cab Rental',
    componentDetails: {
      actualCost: 6000,
      advanceAmount: 2000,
      paidAmount: 1000,
      paidBy: 'Client', // Paid by client directly to vendor
      vehicleType: 'SUV',
    }
  };
  lead = await leadService.addItineraryItem(lead.id, dayId, componentData, userId);
  
  // Verify calculations
  console.log('\n--- Verifying Add Item Calculations ---');
  console.log('Direct paid (expected 3000):', lead.clientDirectPaid);
  console.log('Total paid by client (expected 13000):', lead.totalPaidByClient);
  console.log('Remaining balance (expected 37000):', lead.remainingAmount);

  const addedItem = lead.itinerary[0].items[0];
  console.log('Billing Logs of added item:', JSON.stringify(addedItem.componentDetails?.billingLogs, null, 2));

  // 4. Update the Cab component
  console.log('\n--- Updating Component Cost & Payer ---');
  const updatedComponentData = {
    type: 'CAB',
    title: 'Cab Rental (Updated)',
    componentDetails: {
      actualCost: 8000, // increased
      advanceAmount: 3000, // increased
      paidAmount: 1500, // increased
      paidBy: 'Client',
      vehicleType: 'SUV Luxury',
    }
  };
  lead = await leadService.updateItineraryItem(lead.id, dayId, addedItem._id, updatedComponentData, userId);

  // Verify updated calculations
  console.log('\n--- Verifying Update Item Calculations ---');
  console.log('Direct paid (expected 4500):', lead.clientDirectPaid);
  console.log('Total paid by client (expected 14500):', lead.totalPaidByClient);
  console.log('Remaining balance (expected 35500):', lead.remainingAmount);

  const updatedItem = lead.itinerary[0].items[0];
  console.log('Billing Logs of updated item:', JSON.stringify(updatedItem.componentDetails?.billingLogs, null, 2));

  // Cleanup
  console.log('\n--- Cleaning up test lead ---');
  await Lead.deleteOne({ _id: lead.id });
  console.log('Cleaned up successfully');

  await mongoose.connection.close();
}

run().catch(async (err) => {
  console.error(err);
  await mongoose.connection.close();
});
