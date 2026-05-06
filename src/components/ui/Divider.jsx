import React from 'react';

const Divider = ({ label }) => {
  if (label) {
    return (
      <div className="flex items-center gap-4 my-6">
        <div className="flex-1 h-px bg-ui-border" />
        <span className="text-sm text-ui-muted font-medium">{label}</span>
        <div className="flex-1 h-px bg-ui-border" />
      </div>
    );
  }

  return <hr className="border-none h-px bg-ui-border my-6" />;
};

export default Divider;
