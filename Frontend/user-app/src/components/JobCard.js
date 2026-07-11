import React from 'react';
import { Link } from 'react-router-dom';

const JobCard = ({ job }) => {
  const getTypeColor = (type) => {
    const colors = {
      'Full-Time': 'cyan',
      'Part-Time': 'blue',
      'Contract': 'purple',
      'Internship': 'green',
      'Remote': 'orange'
    };
    return colors[type] || 'cyan';
  };

  const formatSalary = (salary) => {
    if (!salary || (!salary.min && !salary.max)) return null;
    const currency = salary.currency || 'INR';
    const symbol = currency === 'INR' ? '₹' : '$';
    if (salary.min && salary.max) {
      return `${symbol}${salary.min.toLocaleString()} - ${symbol}${salary.max.toLocaleString()}`;
    }
    if (salary.min) return `${symbol}${salary.min.toLocaleString()}+`;
    if (salary.max) return `Up to ${symbol}${salary.max.toLocaleString()}`;
    return null;
  };

  const typeColor = getTypeColor(job.jobType);
  const salaryStr = formatSalary(job.salary);

  return (
    <Link to={`/jobs/${job._id}`} className="job-card">
      <div className="job-card-header">
        <div className="job-card-company-logo">
          {job.company?.logo ? (
            <img src={job.company.logo} alt={job.company?.name} className="company-logo-img" />
          ) : (
            <span className="company-logo-fallback">
              {job.company?.name?.charAt(0)?.toUpperCase() || '?'}
            </span>
          )}
        </div>
        <div className="job-card-header-info">
          <h3 className="job-card-title">{job.title}</h3>
          <span className="job-card-company-name">{job.company?.name || 'Unknown Company'}</span>
        </div>
        <span className={`job-type-badge badge-${typeColor}`}>
          {job.jobType}
        </span>
      </div>

      <div className="job-card-meta">
        <span className="job-meta-item">📍 {job.location}</span>
        {job.experience && (
          <span className="job-meta-item">
            💼 {job.experience.level === 'Fresher' ? 'Fresher' : `${job.experience.min || 0}${job.experience.max ? `-${job.experience.max}` : '+'} yrs`}
          </span>
        )}
        {salaryStr && <span className="job-meta-item">💰 {salaryStr}</span>}
        {job.openings > 1 && <span className="job-meta-item">👥 {job.openings} openings</span>}
      </div>

      {(job.tags?.length > 0 || job.skills?.length > 0) && (
        <div className="job-card-tags">
          {job.tags?.slice(0, 3).map((tag, i) => (
            <span key={`tag-${i}`} className="job-tag tag-accent">{tag}</span>
          ))}
          {job.skills?.slice(0, 3).map((skill, i) => (
            <span key={`skill-${i}`} className="job-tag tag-default">{skill}</span>
          ))}
          {(job.tags?.length + job.skills?.length) > 6 && (
            <span className="job-tag tag-more">+{(job.tags?.length + job.skills?.length) - 6}</span>
          )}
        </div>
      )}

      {job.education && (
        <div className="job-card-education">
          🎓 {job.education}
        </div>
      )}

      <div className="job-card-footer">
        <span className="job-card-date">
          {new Date(job.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
        </span>
        {job.deadline && (
          <span className="job-card-deadline">
            ⏰ Deadline: {new Date(job.deadline).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
          </span>
        )}
      </div>
    </Link>
  );
};

export default JobCard;
