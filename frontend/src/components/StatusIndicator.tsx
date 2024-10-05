import React from 'react';
import { CheckCircle, XCircle, AlertCircle, Loader2 } from 'lucide-react';
import clsx from 'clsx';

interface StatusIndicatorProps {
  status: 'success' | 'error' | 'warning' | 'loading' | 'idle';
  message?: string;
  className?: string;
}

const StatusIndicator: React.FC<StatusIndicatorProps> = ({ 
  status, 
  message, 
  className 
}) => {
  const getStatusConfig = () => {
    switch (status) {
      case 'success':
        return {
          icon: CheckCircle,
          color: 'text-green-600',
          bgColor: 'bg-green-50',
          borderColor: 'border-green-200',
        };
      case 'error':
        return {
          icon: XCircle,
          color: 'text-red-600',
          bgColor: 'bg-red-50',
          borderColor: 'border-red-200',
        };
      case 'warning':
        return {
          icon: AlertCircle,
          color: 'text-yellow-600',
          bgColor: 'bg-yellow-50',
          borderColor: 'border-yellow-200',
        };
      case 'loading':
        return {
          icon: Loader2,
          color: 'text-blue-600',
          bgColor: 'bg-blue-50',
          borderColor: 'border-blue-200',
        };
      default:
        return null;
    }
  };

  const config = getStatusConfig();

  if (!config || !message) {
    return null;
  }

  const Icon = config.icon;

  return (
    <div
      className={clsx(
        'flex items-center p-4 rounded-lg border',
        config.bgColor,
        config.borderColor,
        className
      )}
    >
      <Icon
        className={clsx(
          'h-5 w-5 mr-3',
          config.color,
          status === 'loading' && 'animate-spin'
        )}
      />
      <p className={clsx('text-sm font-medium', config.color)}>
        {message}
      </p>
    </div>
  );
};

export default StatusIndicator;
