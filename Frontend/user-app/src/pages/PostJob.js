import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth, API_BASE_URL } from '../context/AuthContext';

const JOB_TYPES = ['Full-Time', 'Part-Time', 'Contract', 'Internship', 'Remote'];
const EXP_LEVELS = ['Fresher', 'Junior', 'Mid-Level', 'Senior', 'Lead', 'Any'];

const PostJob = () => {
  const { token, user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const editId = searchParams.get('edit');

  const [myCompanies, setMyCompanies] = useState([]);
  const [loadingCompanies, setLoadingCompanies] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [form, setForm] = useState({
    title: '',
    description: '',
    company: '',
    location: '',
    jobType: 'Full-Time',
    salaryMin: '',
    salaryMax: '',
    salaryCurrency: 'INR',
    skills: '',
    tags: '',
    education: '',
    expMin: '',
    expMax: '',
    expLevel: 'Any',
    openings: 1,
    deadline: '',
    status: 'Open'
  });

  // Fetch user's companies
  useEffect(() => {
    const fetchCompanies = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/company/my`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await response.json();
        if (data.success) {
          if (data.companies && data.companies.length > 0) {
            setMyCompanies(data.companies);
            if (!editId) {
              setForm(prev => ({ ...prev, company: data.companies[0]._id }));
            }
          } else if (user?.role === 'Company') {
            // Silently create a default company profile so the user isn't blocked
            const createRes = await fetch(`${API_BASE_URL}/company`, {
              method: 'POST',
              headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
              },
              body: JSON.stringify({
                name: `${user.name} Corp`,
                industry: 'General',
                location: 'Remote',
                description: `Default corporate profile for ${user.name}`
              })
            });
            const createData = await createRes.json();
            if (createData.success) {
              setMyCompanies([createData.company]);
              if (!editId) {
                setForm(prev => ({ ...prev, company: createData.company._id }));
              }
            }
          } else {
            setMyCompanies([]);
          }
        }
      } catch (err) {
        console.error('Failed to fetch companies', err);
      } finally {
        setLoadingCompanies(false);
      }
    };
    if (token && user) {
      fetchCompanies();
    }
  }, [token, editId, user]);

  // If editing, fetch existing job
  useEffect(() => {
    if (!editId) return;
    const fetchJob = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/job/${editId}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await response.json();
        if (data.success) {
          const j = data.job;
          setForm({
            title: j.title || '',
            description: j.description || '',
            company: j.company?._id || '',
            location: j.location || '',
            jobType: j.jobType || 'Full-Time',
            salaryMin: j.salary?.min || '',
            salaryMax: j.salary?.max || '',
            salaryCurrency: j.salary?.currency || 'INR',
            skills: j.skills?.join(', ') || '',
            tags: j.tags?.join(', ') || '',
            education: j.education || '',
            expMin: j.experience?.min ?? '',
            expMax: j.experience?.max ?? '',
            expLevel: j.experience?.level || 'Any',
            openings: j.openings || 1,
            deadline: j.deadline ? j.deadline.split('T')[0] : '',
            status: j.status || 'Open'
          });
        }
      } catch (err) {
        setError('Failed to load job for editing');
      }
    };
    fetchJob();
  }, [editId, token]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!form.title || !form.description || !form.company || !form.location) {
      setError('Title, description, company, and location are required.');
      return;
    }

    setSubmitting(true);

    const payload = {
      title: form.title,
      description: form.description,
      company: form.company,
      location: form.location,
      jobType: form.jobType,
      salary: {
        min: form.salaryMin ? parseInt(form.salaryMin) : undefined,
        max: form.salaryMax ? parseInt(form.salaryMax) : undefined,
        currency: form.salaryCurrency
      },
      skills: form.skills ? form.skills.split(',').map(s => s.trim()).filter(Boolean) : [],
      tags: form.tags ? form.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
      education: form.education,
      experience: {
        min: form.expMin !== '' ? parseInt(form.expMin) : 0,
        max: form.expMax !== '' ? parseInt(form.expMax) : undefined,
        level: form.expLevel
      },
      openings: parseInt(form.openings) || 1,
      deadline: form.deadline || undefined,
      status: form.status
    };

    try {
      const url = editId ? `${API_BASE_URL}/job/${editId}` : `${API_BASE_URL}/job`;
      const method = editId ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });
      const data = await response.json();

      if (data.success) {
        setSuccess(editId ? 'Job updated successfully!' : 'Job posted successfully!');
        setTimeout(() => navigate('/my-jobs'), 1500);
      } else {
        setError(data.message || 'Failed to save job');
      }
    } catch (err) {
      setError('Failed to connect to server');
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingCompanies) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading...</p>
      </div>
    );
  }

  if (myCompanies.length === 0) {
    return (
      <div className="jobs-page">
        <div className="empty-files-placeholder">
          <span className="empty-icon">🏢</span>
          <p className="empty-text">You don't have a company profile yet</p>
          <p className="empty-subtext">Create a company first before posting jobs</p>
          <button className="btn-primary" style={{ marginTop: '1.5rem', maxWidth: '250px' }} onClick={() => navigate('/companies')}>
            Create Company
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="post-job-page">
      <h2 className="section-title">{editId ? '✏️ Edit Job' : '➕ Post New Job'}</h2>
      <p className="page-indicator">{editId ? 'Update your job posting details' : 'Fill in the details to create a new job listing'}</p>

      {error && <div className="alert alert-error">⚠️ {error}</div>}
      {success && <div className="alert alert-success">✓ {success}</div>}

      <form className="post-job-form glass-panel" onSubmit={handleSubmit}>
        <div className="form-row">
          <div className="form-group">
            <label className="form-label" htmlFor="pj-title">Job Title *</label>
            <input type="text" id="pj-title" name="title" className="form-input" placeholder="e.g. Frontend Developer" value={form.title} onChange={handleChange} disabled={submitting} required />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="pj-company">Company *</label>
            <select id="pj-company" name="company" className="form-input" value={form.company} onChange={handleChange} disabled={submitting || !!editId}>
              {myCompanies.map(c => (
                <option key={c._id} value={c._id}>{c.name}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="pj-desc">Description *</label>
          <textarea id="pj-desc" name="description" className="form-input form-textarea" placeholder="Describe the role, responsibilities, and requirements..." value={form.description} onChange={handleChange} disabled={submitting} rows={5} required />
        </div>

        <div className="form-row form-row-3">
          <div className="form-group">
            <label className="form-label" htmlFor="pj-location">Location *</label>
            <input type="text" id="pj-location" name="location" className="form-input" placeholder="e.g. Bangalore, India" value={form.location} onChange={handleChange} disabled={submitting} required />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="pj-type">Job Type</label>
            <select id="pj-type" name="jobType" className="form-input" value={form.jobType} onChange={handleChange} disabled={submitting}>
              {JOB_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="pj-status">Status</label>
            <select id="pj-status" name="status" className="form-input" value={form.status} onChange={handleChange} disabled={submitting}>
              <option value="Open">Open</option>
              <option value="Draft">Draft</option>
              <option value="Closed">Closed</option>
            </select>
          </div>
        </div>

        <div className="form-row form-row-3">
          <div className="form-group">
            <label className="form-label" htmlFor="pj-salary-min">Salary Min</label>
            <input type="number" id="pj-salary-min" name="salaryMin" className="form-input" placeholder="e.g. 300000" value={form.salaryMin} onChange={handleChange} disabled={submitting} />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="pj-salary-max">Salary Max</label>
            <input type="number" id="pj-salary-max" name="salaryMax" className="form-input" placeholder="e.g. 600000" value={form.salaryMax} onChange={handleChange} disabled={submitting} />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="pj-currency">Currency</label>
            <select id="pj-currency" name="salaryCurrency" className="form-input" value={form.salaryCurrency} onChange={handleChange} disabled={submitting}>
              <option value="INR">INR (₹)</option>
              <option value="USD">USD ($)</option>
            </select>
          </div>
        </div>

        <div className="form-row form-row-3">
          <div className="form-group">
            <label className="form-label" htmlFor="pj-exp-level">Experience Level</label>
            <select id="pj-exp-level" name="expLevel" className="form-input" value={form.expLevel} onChange={handleChange} disabled={submitting}>
              {EXP_LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="pj-exp-min">Min Years</label>
            <input type="number" id="pj-exp-min" name="expMin" className="form-input" placeholder="0" min="0" value={form.expMin} onChange={handleChange} disabled={submitting} />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="pj-exp-max">Max Years</label>
            <input type="number" id="pj-exp-max" name="expMax" className="form-input" placeholder="e.g. 5" min="0" value={form.expMax} onChange={handleChange} disabled={submitting} />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label" htmlFor="pj-education">Education Requirement</label>
            <input type="text" id="pj-education" name="education" className="form-input" placeholder="e.g. B.Tech in CS, Any Graduate" value={form.education} onChange={handleChange} disabled={submitting} />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="pj-openings">Openings</label>
            <input type="number" id="pj-openings" name="openings" className="form-input" min="1" value={form.openings} onChange={handleChange} disabled={submitting} />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="pj-skills">Skills (comma separated)</label>
          <input type="text" id="pj-skills" name="skills" className="form-input" placeholder="e.g. React, Node.js, MongoDB" value={form.skills} onChange={handleChange} disabled={submitting} />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="pj-tags">Tags (comma separated)</label>
          <input type="text" id="pj-tags" name="tags" className="form-input" placeholder="e.g. Urgent, Remote-Friendly, Startup" value={form.tags} onChange={handleChange} disabled={submitting} />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="pj-deadline">Application Deadline</label>
          <input type="date" id="pj-deadline" name="deadline" className="form-input" value={form.deadline} onChange={handleChange} disabled={submitting} />
        </div>

        <button type="submit" className="btn-primary" disabled={submitting}>
          {submitting ? 'Saving...' : editId ? 'Update Job' : 'Post Job'}
        </button>
      </form>
    </div>
  );
};

export default PostJob;
