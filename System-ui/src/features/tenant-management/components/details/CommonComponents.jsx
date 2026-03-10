const getInfoBlockClasses = (variant) => {
  switch (variant) {
    case 'success':
      return {
        container: 'bg-green-100 text-green-600',
        title: 'text-green-900',
        text: 'text-green-600',
      };
    case 'warning':
      return {
        container: 'bg-yellow-100 text-yellow-600',
        title: 'text-yellow-900',
        text: 'text-yellow-600',
      };
    case 'danger':
      return {
        container: 'bg-red-100 text-red-600',
        title: 'text-red-900',
        text: 'text-red-600',
      };
    case 'secondary':
      return {
        container: 'bg-gray-100 text-gray-600',
        title: 'text-gray-900',
        text: 'text-gray-600',
      };
    case 'primary':
    default:
      return {
        container: 'bg-indigo-100 text-indigo-600',
        title: 'text-indigo-900',
        text: 'text-indigo-600',
      };
  }
};

export const InfoBlock = ({ icon: Icon, title, children, variant = "primary" }) => {
  const classes = getInfoBlockClasses(variant);
  return (
    <div className="flex items-start gap-4">
      <div className={`p-3 rounded-full flex items-center justify-center ${classes.container}`}>
        <Icon size={20} />
      </div>
      <div className="flex-1">
        <h3 className={`text-lg font-bold ${classes.title}`}>{title}</h3>
        <p className={`mt-1 text-sm ${classes.text}`}>{children}</p>
      </div>
    </div>
  );
};

export const SectionCard = ({ title, children, actions }) => (
  <div className="bg-white rounded-xl shadow-md border border-gray-200">
    <div className="p-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold text-gray-900">{title}</h2>
        {actions && <div className="flex space-x-2">{actions}</div>}
      </div>
      {children}
    </div>
  </div>
);