import { Request, Response } from 'express';
import Client, { IClient } from '../models/Client';
import { AuthRequest } from '../middleware/auth';
import { requirePermission } from '../middleware/permissions';
import { validationResult } from 'express-validator';

export const getClients = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const clients: IClient[] = await Client.find().sort({ createdAt: -1 });
    res.status(200).json(clients);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching clients', error });
  }
};

export const getClient = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const client: IClient | null = await Client.findById(req.params.id);
    
    if (!client) {
      res.status(404).json({ message: 'Client not found' });
      return;
    }
    
    res.status(200).json(client);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching client', error });
  }
};

export const createClient = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    console.log('Received client creation request:', req.body);
    
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      console.log('Validation errors:', errors.array());
      res.status(400).json({ 
        message: 'Validation failed', 
        errors: errors.array() 
      });
      return;
    }

    console.log('Creating client with data:', req.body);
    const client = new Client(req.body);
    const savedClient: IClient = await client.save();
    console.log('Client created successfully:', savedClient);
    res.status(201).json(savedClient);
  } catch (error: any) {
    console.error('Client creation error in controller:', error);
    console.error('Error details:', {
      name: error.name,
      message: error.message,
      code: error.code,
      errors: error.errors
    });
    
    // Handle duplicate email error specifically
    if (error.code === 11000 && error.keyPattern?.email) {
      res.status(400).json({ 
        message: 'A client with this email already exists', 
        error: 'Email already registered',
        field: 'email'
      });
      return;
    }
    
    res.status(400).json({ message: 'Error creating client', error: error.message });
  }
};

export const updateClient = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({ 
        message: 'Validation failed', 
        errors: errors.array() 
      });
      return;
    }

    const client: IClient | null = await Client.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    
    if (!client) {
      res.status(404).json({ message: 'Client not found' });
      return;
    }
    
    res.status(200).json(client);
  } catch (error) {
    console.error('Client update error:', error);
    res.status(400).json({ message: 'Error updating client', error });
  }
};

export const deleteClient = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const client: IClient | null = await Client.findByIdAndDelete(req.params.id);
    
    if (!client) {
      res.status(404).json({ message: 'Client not found' });
      return;
    }
    
    res.status(200).json({ message: 'Client deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting client', error });
  }
};
