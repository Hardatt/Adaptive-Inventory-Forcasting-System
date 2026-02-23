const Loading = ({ size = 'md', text = 'Loading...' }) => {
  const sizeMap = { sm: 'h-4 w-4', md: 'h-8 w-8', lg: 'h-12 w-12' };
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-12">
      <div className={`${sizeMap[size]} animate-spin rounded-full border-4 border-gray-200 border-t-blue-600`} />
      {text && <p className="text-sm text-gray-500">{text}</p>}
    </div>
  );
};

export const InlineLoading = () => (
  <div className="flex items-center gap-2 text-sm text-gray-500">
    <div className="h-4 w-4 animate-spin rounded-full border-2 border-gray-300 border-t-blue-600" />
    <span>Loading...</span>
  </div>
);

export default Loading;
