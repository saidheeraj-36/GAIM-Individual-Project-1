import React from 'react';

interface SpinnerProps {
    fullScreen?: boolean;
}

const Spinner: React.FC<SpinnerProps> = ({ fullScreen = false }) => {
    if(fullScreen) {
        return (
            <div className="fixed inset-0 bg-white bg-opacity-80 flex justify-center items-center z-50">
                <div className="animate-spin rounded-full h-12 w-12 border-b-4 border-orange-500"></div>
            </div>
        )
    }

  return (
    <div className="flex justify-center items-center">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500"></div>
    </div>
  );
};

export default Spinner;