import React, { useState, useContext } from 'react';
import { PortalContext } from './PortalProvider';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import { Star } from 'lucide-react';
import ModalWithForm from '../../components/ui/modal';

const LoyaltyRewardsPage = () => {
    const { customerInfo, loyaltyRewards } = useContext(PortalContext);
    const [isRedeemModalOpen, setIsRedeemModalOpen] = useState(false);
    const [selectedReward, setSelectedReward] = useState(null);

    const openRedeemModal = (reward) => {
        setSelectedReward(reward);
        setIsRedeemModalOpen(true);
    };

    const confirmRedemption = () => {
        if (selectedReward && customerInfo.loyaltyPoints >= selectedReward.pointsCost) {
            // In a real app: make API call to redeem
            // For mock: simulate deduction
            customerInfo.loyaltyPoints -= selectedReward.pointsCost; // Direct mock mutation
            alert(`Successfully redeemed "${selectedReward.name}"! Points remaining: ${customerInfo.loyaltyPoints}`);
            setIsRedeemModalOpen(false);
            setSelectedReward(null);
        } else {
            alert("Not enough points to redeem this reward.");
        }
    };

    return (
        <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-6 flex items-center">
                <Star className="w-8 h-8 mr-2 text-blue-600" /> Loyalty & Rewards
            </h1>
            <Card className="p-6 mb-6">
                <h2 className="text-2xl font-semibold mb-4 text-green-700 dark:text-green-300">
                    Your Current Loyalty Points: <span className="text-4xl font-bold">{customerInfo.loyaltyPoints}</span>
                </h2>
                <p className="text-gray-600 dark:text-gray-400">Earn points with every purchase and redeem them for exclusive benefits!</p>
            </Card>

            <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100 mb-4">Available Rewards</h2>
            {loyaltyRewards.length === 0 ? (
                <Card className="p-6 text-center text-gray-500 dark:text-gray-400 py-8">No rewards available at this time.</Card>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {loyaltyRewards.map(reward => (
                        <Card key={reward.id} className="p-5 flex flex-col justify-between">
                            <div>
                                <h3 className="text-xl font-semibold text-blue-700 dark:text-blue-300 mb-2">{reward.name}</h3>
                                <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">{reward.description}</p>
                            </div>
                            <div className="flex justify-between items-center mt-4">
                                <span className="text-lg font-bold text-green-600 dark:text-green-400">{reward.pointsCost} Points</span>
                                <Button
                                    variant="primary"
                                    size="sm"
                                    onClick={() => openRedeemModal(reward)}
                                    disabled={customerInfo.loyaltyPoints < reward.pointsCost}
                                >
                                    {customerInfo.loyaltyPoints < reward.pointsCost ? 'Not Enough Points' : 'Redeem'}
                                </Button>
                            </div>
                        </Card>
                    ))}
                </div>
            )}
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-6">
                *Loyalty points are updated after successful order completion and payment.
            </p>

            {/* Redeem Confirmation Modal */}
            <ModalWithForm
                isOpen={isRedeemModalOpen}
                onClose={() => setIsRedeemModalOpen(false)}
                title="Confirm Reward Redemption"
                className="border-green-500"
            >
                {selectedReward && (
                    <div className="text-center">
                        <p className="text-lg mb-4">
                            Are you sure you want to redeem "<strong>{selectedReward.name}</strong>" for <strong>{selectedReward.pointsCost} points</strong>?
                        </p>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">
                            You currently have {customerInfo.loyaltyPoints} points.
                        </p>
                        <div className="flex justify-center space-x-4">
                            <Button onClick={() => setIsRedeemModalOpen(false)} variant="secondary">
                                Cancel
                            </Button>
                            <Button onClick={confirmRedemption} variant="success">
                                Confirm Redemption
                            </Button>
                        </div>
                    </div>
                )}
            </ModalWithForm>
        </div>
    );
};

export default LoyaltyRewardsPage;
