import React from 'react';
import { Link } from 'react-router-dom';

const CompanyCard = ({ company }) => {
  return (
    <Link to={`/companies/${company._id}`} className="company-card">
      <div className="company-card-logo">
        {company.logo ? (
          <img src={company.logo} alt={company.name} className="company-logo-img" />
        ) : (
          <span className="company-logo-fallback">
            {company.name?.charAt(0)?.toUpperCase() || '?'}
          </span>
        )}
      </div>
      <div className="company-card-info">
        <h3 className="company-card-name">{company.name}</h3>
        {company.industry && (
          <span className="company-card-industry">{company.industry}</span>
        )}
        {company.location && (
          <span className="company-card-location">📍 {company.location}</span>
        )}
      </div>
      {company.description && (
        <p className="company-card-desc">
          {company.description.length > 100
            ? company.description.substring(0, 100) + '...'
            : company.description}
        </p>
      )}
    </Link>
  );
};

export default CompanyCard;
