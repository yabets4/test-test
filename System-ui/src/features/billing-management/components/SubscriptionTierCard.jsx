import Button from '../../../components/Button';
function SubscriptionTierCard({ tier, onSelect }) {
  return (
    <div className={`p-8 rounded-lg shadow-lg dark:shadow-slate-900/50 flex flex-col items-center text-center transition-transform duration-300 hover:scale-105 ${tier.isPopular ? 'bg-blue-600 dark:bg-blue-700 text-white' : 'bg-white dark:bg-slate-800 text-gray-900 dark:text-white border border-gray-200 dark:border-slate-700'}`}>

      {/* Popular Tier Label */}
      {tier.isPopular && (
        <span className="mb-4 px-3 py-1 rounded-full text-xs font-semibold bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow">
          Most Popular
        </span>
      )}

      {/* Tier Name */}
      <h3 className={`text-2xl font-bold mb-2 ${tier.isPopular ? 'text-white' : 'text-gray-900 dark:text-white'}`}>
        {tier.name}
      </h3>

      {/* Tier Price */}
      <p className={`text-4xl font-extrabold mb-6 ${tier.isPopular ? 'text-white' : 'text-gray-900 dark:text-white'}`}>
        {tier.price}
      </p>

      {/* Feature List */}
      <ul className="list-none space-y-3 mb-8 text-sm">
        {tier.features.map((feature, index) => (
          <li key={index} className={`flex items-center space-x-2 ${tier.isPopular ? 'text-gray-200 dark:text-gray-300' : 'text-gray-600 dark:text-gray-300'}`}>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className={`h-5 w-5 ${tier.isPopular ? 'text-white' : 'text-blue-500 dark:text-blue-400'}`}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            <span>{feature}</span>
          </li>
        ))}
      </ul>

      {/* Action Button */}
      <Button
        variant={tier.isPopular ? 'secondary' : 'primary'}
        onClick={() => onSelect(tier.name)}
        className="w-full"
      >
        Select Plan
      </Button>
    </div>
  );
}

export default SubscriptionTierCard;
