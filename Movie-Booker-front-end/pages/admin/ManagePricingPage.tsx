import React, { useState, useEffect } from 'react';
import { pricingApi } from '../../services/api';

interface ManagePricingPageProps {
  dispatch?: any;
}

const ManagePricingPage: React.FC<ManagePricingPageProps> = ({ dispatch }) => {
  const [formData, setFormData] = useState({
    CHILD_PRICE: '',
    ADULT_PRICE: '',
    SENIOR_PRICE: '',
    ONLINE_FEE: '',
    SALES_TAX: '',
  });
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Load current pricing on component mount
  useEffect(() => {
    fetchCurrentPricing();
  }, []);

  const fetchCurrentPricing = async () => {
    try {
      setFetchLoading(true);
      const response = await pricingApi.getAllPricing();
      
      if (response.success && response.data) {
        const pricingMap: any = {};
        response.data.forEach((setting: any) => {
          pricingMap[setting.settingKey] = setting.settingValue.toString();
        });
        
        setFormData({
          CHILD_PRICE: pricingMap.CHILD_PRICE || '',
          ADULT_PRICE: pricingMap.ADULT_PRICE || '',
          SENIOR_PRICE: pricingMap.SENIOR_PRICE || '',
          ONLINE_FEE: pricingMap.ONLINE_FEE || '',
          SALES_TAX: pricingMap.SALES_TAX || '',
        });
      }
    } catch (err: any) {
      console.error('Failed to fetch pricing:', err);
      setError(err.message || 'Failed to load pricing settings');
    } finally {
      setFetchLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    
    // Allow empty string or valid decimal numbers
    if (value === '' || /^\d*\.?\d{0,2}$/.test(value)) {
      setFormData(prev => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    // Validate all fields are filled and positive
    const requiredFields = ['CHILD_PRICE', 'ADULT_PRICE', 'SENIOR_PRICE', 'ONLINE_FEE', 'SALES_TAX'];
    for (const field of requiredFields) {
      const value = parseFloat(formData[field as keyof typeof formData]);
      if (!formData[field as keyof typeof formData] || isNaN(value) || value < 0) {
        setError(`Please enter a valid value for ${field.replace('_', ' ').toLowerCase()}`);
        return;
      }
    }

    // Additional validation for SALES_TAX (should be between 0 and 1)
    const salesTax = parseFloat(formData.SALES_TAX);
    if (salesTax < 0 || salesTax > 1) {
      setError('Sales tax must be between 0 and 1 (e.g., 0.07 for 7%)');
      return;
    }

    try {
      setLoading(true);

      // Convert form data to numbers
      const pricingData = {
        CHILD_PRICE: parseFloat(formData.CHILD_PRICE),
        ADULT_PRICE: parseFloat(formData.ADULT_PRICE),
        SENIOR_PRICE: parseFloat(formData.SENIOR_PRICE),
        ONLINE_FEE: parseFloat(formData.ONLINE_FEE),
        SALES_TAX: parseFloat(formData.SALES_TAX),
      };

      // Get current user ID if available (you may need to get this from your auth context)
      const currentUser = localStorage.getItem('user');
      const userId = currentUser ? JSON.parse(currentUser).id : null;

      await pricingApi.updatePricing(pricingData, userId);

      setSuccess('Pricing settings updated successfully!');
      
      // Auto-hide success message after 3 seconds
      setTimeout(() => {
        setSuccess(null);
      }, 3000);

    } catch (err: any) {
      console.error('Failed to update pricing:', err);
      setError(err.message || 'Failed to update pricing settings');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    fetchCurrentPricing();
    setError(null);
    setSuccess(null);
  };

  if (fetchLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-900">
        <div className="text-white text-xl">Loading pricing settings...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Manage Pricing</h1>

        {/* Success Message */}
        {success && (
          <div className="mb-6 p-4 bg-green-600 text-white rounded-lg">
            {success}
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-600 text-white rounded-lg">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-gray-800 p-6 rounded-lg shadow-lg">
          <div className="mb-6">
            <h2 className="text-xl font-semibold mb-4">Ticket Prices</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Child Price */}
              <div>
                <label htmlFor="CHILD_PRICE" className="block text-sm font-medium mb-2">
                  Child Price ($) *
                </label>
                <input
                  type="text"
                  id="CHILD_PRICE"
                  name="CHILD_PRICE"
                  value={formData.CHILD_PRICE}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="8.50"
                  required
                />
              </div>

              {/* Adult Price */}
              <div>
                <label htmlFor="ADULT_PRICE" className="block text-sm font-medium mb-2">
                  Adult Price ($) *
                </label>
                <input
                  type="text"
                  id="ADULT_PRICE"
                  name="ADULT_PRICE"
                  value={formData.ADULT_PRICE}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="14.00"
                  required
                />
              </div>

              {/* Senior Price */}
              <div>
                <label htmlFor="SENIOR_PRICE" className="block text-sm font-medium mb-2">
                  Senior Price ($) *
                </label>
                <input
                  type="text"
                  id="SENIOR_PRICE"
                  name="SENIOR_PRICE"
                  value={formData.SENIOR_PRICE}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="9.50"
                  required
                />
              </div>
            </div>
          </div>

          <div className="mb-6">
            <h2 className="text-xl font-semibold mb-4">Fees & Taxes</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Online Booking Fee */}
              <div>
                <label htmlFor="ONLINE_FEE" className="block text-sm font-medium mb-2">
                  Online Booking Fee ($) *
                </label>
                <input
                  type="text"
                  id="ONLINE_FEE"
                  name="ONLINE_FEE"
                  value={formData.ONLINE_FEE}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="1.50"
                  required
                />
              </div>

              {/* Sales Tax */}
              <div>
                <label htmlFor="SALES_TAX" className="block text-sm font-medium mb-2">
                  Sales Tax Rate (decimal) *
                </label>
                <input
                  type="text"
                  id="SALES_TAX"
                  name="SALES_TAX"
                  value={formData.SALES_TAX}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="0.07"
                  required
                />
                <p className="text-sm text-gray-400 mt-1">
                  Enter as decimal (e.g., 0.07 for 7%)
                </p>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-4">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Updating...' : 'Update Pricing'}
            </button>
            
            <button
              type="button"
              onClick={handleReset}
              disabled={loading}
              className="bg-gray-600 hover:bg-gray-700 text-white font-semibold py-3 px-6 rounded-lg transition duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Reset
            </button>
          </div>

          <p className="text-sm text-gray-400 mt-4">
            * All fields are required. Changes will take effect immediately.
          </p>
        </form>

        {/* Information Box */}
        <div className="mt-6 bg-blue-900 bg-opacity-30 border border-blue-700 rounded-lg p-4">
          <h3 className="text-lg font-semibold mb-2">💡 Pricing Guidelines</h3>
          <ul className="list-disc list-inside space-y-1 text-sm text-gray-300">
            <li>All prices should be in USD ($)</li>
            <li>Ticket prices must be positive numbers</li>
            <li>Sales tax should be entered as a decimal (0.07 = 7%)</li>
            <li>Changes will be reflected immediately in the booking system</li>
            <li>Price history is tracked with your user ID</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default ManagePricingPage;
