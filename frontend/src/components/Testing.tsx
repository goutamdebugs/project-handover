import React, { useEffect } from 'react';

const Testing: React.FC = () => {
    
    useEffect(() => {
        throw new Error("BOOM! 💥 The Testing Component crashed intentionally!");
    }, []);

    return (
        <div className="p-10 text-center">
            <h1 className="text-2xl text-white">Loading Test Component...</h1>
        </div>
    );
};
export  default Testing;