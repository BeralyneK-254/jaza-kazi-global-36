// API service for project/task management
const BASE_URL = 'https://rk-task-service.devsinkenya.com';

// Types based on the protobuf definitions
export interface Project {
  id: number;
  title: string;
  description: string;
  client_id: number;
  minimum_budget: number;
  maximum_budget: number;
  deadline: string;
  project_type: string;
  budget_type: string;
  status: ProjectStatus;
  subrole_required: SubRole;
  created_at: string;
  updated_at: string;
  is_disabled: boolean;
  bid_coin_requirement: number;
  required_skills: string[];
  expected_duration: string;
  experience_level: string;
  location_preference: string;
  require_portfolio: boolean;
  verified_freelancers_only: boolean;
  attachments: string[];
  progress_percentage: number;
  paid_amount: number;
  remaining_amount: number;
  message_count: number;
  file_count: number;
  priority: string;
}

export interface Application {
  id: number;
  freelancer_id: number;
  project_id: number;
  bid_amount: number;
  cover_letter: string;
  status: ApplicationStatus;
  created_at: string;
  freelancer_name: string;
  is_verified: boolean;
  rating: number;
  project_count: number;
  skills: string[];
}

export enum ProjectStatus {
  STATUS_UNSPECIFIED = 0,
  OPEN = 1,
  IN_PROGRESS = 2,
  COMPLETED = 3,
  APPROVED = 4,
  CANCELLED = 5,
  DISABLED = 6,
}

export enum SubRole {
  SUB_ROLE_UNSPECIFIED = 0,
  TECHNICAL_WRITER = 1,
  WEB_CONTENT_WRITER = 2,
  COPYWRITER = 3,
  GRAPHIC_DESIGNER = 4,
  DEVELOPER = 5,
}

export enum ApplicationStatus {
  APPLICATION_UNSPECIFIED = 0,
  PENDING = 1,
  ACCEPTED = 2,
  REJECTED = 3,
  SHORTLISTED = 4,
  REVIEWED = 5,
}

// API functions
export const projectsApi = {
  // Get dashboard projects (filtered by freelancer skills)
  async getDashboardProjects(freelancerId: number): Promise<Project[]> {
    const response = await fetch(`${BASE_URL}/v1/freelancers/${freelancerId}/display-projects`, {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
      },
    });
    
    if (!response.ok) {
      throw new Error('Failed to fetch dashboard projects');
    }
    
    const data = await response.json();
    
    // Transform backend response to frontend format
    const projects = (data.projects || []).map((project: any) => ({
      id: project.id,
      title: project.title,
      description: project.description,
      client_id: project.client_id || project.clientId,
      minimum_budget: project.minimum_budget || project.minimumBudget,
      maximum_budget: project.maximum_budget || project.maximumBudget,
      deadline: project.deadline,
      project_type: project.project_type || project.projectType,
      budget_type: project.budget_type || project.budgetType,
      status: project.status,
      subrole_required: project.subrole_required || project.subroleRequired,
      created_at: project.created_at || project.createdAt,
      updated_at: project.updated_at || project.updatedAt,
      bid_coin_requirement: project.bid_coin_requirement || project.bidCoinRequirement || 0,
      required_skills: project.required_skills || project.requiredSkills || [],
      expected_duration: project.expected_duration || project.expectedDuration || '',
      experience_level: project.experience_level || project.experienceLevel || '',
      location_preference: project.location_preference || project.locationPreference || '',
      require_portfolio: project.require_portfolio || project.requirePortfolio || false,
      verified_freelancers_only: project.verified_freelancers_only || project.verifiedFreelancersOnly || false,
      attachments: project.attachments || [],
      is_disabled: project.is_disabled || false,
      progress_percentage: project.progress_percentage || 0,
      paid_amount: project.paid_amount || 0,
      remaining_amount: project.remaining_amount || 0,
      message_count: project.message_count || 0,
      file_count: project.file_count || 0,
      priority: project.priority || '',
    }));

    return projects;
  },

  // Get all projects (public for freelancers to browse)
  async getProjects(clientId?: number, status?: ProjectStatus): Promise<Project[]> {
    const params = new URLSearchParams();
    if (clientId) params.append('client_id', clientId.toString());
    if (status) params.append('status', status.toString());
    
    const response = await fetch(`${BASE_URL}/v1/projects?${params}`, {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
      },
    });
    
    if (!response.ok) {
      throw new Error('Failed to fetch projects');
    }
    
    const data = await response.json();
    
    // Transform backend response to frontend format
    const projects = (data.projects || []).map((project: any) => ({
      id: project.id,
      title: project.title,
      description: project.description,
      client_id: project.client_id || project.clientId,
      minimum_budget: project.minimum_budget || project.minimumBudget,
      maximum_budget: project.maximum_budget || project.maximumBudget,
      deadline: project.deadline,
      project_type: project.project_type || project.projectType,
      budget_type: project.budget_type || project.budgetType,
      status: project.status,
      subrole_required: project.subrole_required || project.subroleRequired,
      created_at: project.created_at || project.createdAt,
      updated_at: project.updated_at || project.updatedAt,
      bid_coin_requirement: project.bid_coin_requirement || project.bidCoinRequirement || 0,
      required_skills: project.required_skills || project.requiredSkills || [],
      expected_duration: project.expected_duration || project.expectedDuration || '',
      experience_level: project.experience_level || project.experienceLevel || '',
      location_preference: project.location_preference || project.locationPreference || '',
      require_portfolio: project.require_portfolio || project.requirePortfolio || false,
      verified_freelancers_only: project.verified_freelancers_only || project.verifiedFreelancersOnly || false,
      attachments: project.attachments || [],
      is_disabled: project.is_disabled || false,
      progress_percentage: project.progress_percentage || 0,
      paid_amount: project.paid_amount || 0,
      remaining_amount: project.remaining_amount || 0,
      message_count: project.message_count || 0,
      file_count: project.file_count || 0,
      priority: project.priority || '',
    }));

    return projects;
  },

  // Create a new project (for clients)
  async createProject(projectData: {
    title: string;
    description: string;
    client_id: number;
    minimum_budget: number;
    maximum_budget: number;
    deadline: string;
    project_type: string;
    budget_type: string;
    subrole_required: SubRole;
    bid_coin_requirement: number;
    required_skills: string[];
    expected_duration: string;
    experience_level: string;
    location_preference: string;
    require_portfolio: boolean;
    verified_freelancers_only: boolean;
    attachments: string[];
  }): Promise<{ id: number; message: string; success: boolean }> {
    // Format deadline as ISO timestamp if it's just a date
    const formattedDeadline = projectData.deadline.includes('T') 
      ? projectData.deadline 
      : `${projectData.deadline}T23:59:59.000Z`;

    // Format payload to match backend REST API expectations
    const payload = {
      title: projectData.title,
      description: projectData.description,
      client_id: projectData.client_id,
      minimum_budget: projectData.minimum_budget,
      maximum_budget: projectData.maximum_budget,
      deadline: formattedDeadline, // Send as ISO string for REST API
      project_type: projectData.project_type,
      budget_type: projectData.budget_type,
      subrole_required: projectData.subrole_required,
      bid_coin_requirement: projectData.bid_coin_requirement,
      required_skills: projectData.required_skills || [],
      expected_duration: projectData.expected_duration,
      experience_level: projectData.experience_level,
      location_preference: projectData.location_preference || "",
      require_portfolio: projectData.require_portfolio || false,
      verified_freelancers_only: projectData.verified_freelancers_only || false,
      attachments: projectData.attachments || []
    };

    console.log('Sending project creation payload:', JSON.stringify(payload, null, 2));

    const response = await fetch(`${BASE_URL}/v1/task/create`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
      },
      body: JSON.stringify(payload),
    });
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error('Project creation failed:', errorText);
      throw new Error(`Failed to create project: ${response.status} ${response.statusText}`);
    }
    
    return response.json();
  },

  // Apply to a project
  async applyToProject(
    projectId: number,
    freelancerId: number,
    coverLetter: string
  ): Promise<{ application_id: number; message: string; success: boolean }> {
    const response = await fetch(`${BASE_URL}/v1/projects/${projectId}/apply`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
      },
      body: JSON.stringify({
        freelancer_id: freelancerId,
        project_id: projectId,
        cover_letter: coverLetter,
      }),
    });
    
    if (!response.ok) {
      throw new Error('Failed to apply to project');
    }
    
    return response.json();
  },

  // Bid on a project
  async bidOnProject(
    projectId: number,
    freelancerId: number,
    coverLetter: string,
    bidAmount: number
  ): Promise<{ status: string; message: string; success: boolean; deducted_coins: number }> {
    const response = await fetch(`${BASE_URL}/v1/projects/${projectId}/bid`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
      },
      body: JSON.stringify({
        project_id: projectId,
        freelancer_id: freelancerId,
        cover_letter: coverLetter,
        bid_amount: bidAmount,
      }),
    });
    
    if (!response.ok) {
      throw new Error('Failed to bid on project');
    }
    
    return response.json();
  },

  // Get freelancer's projects
  async getFreelancerProjects(
    freelancerId: number,
    status?: ProjectStatus
  ): Promise<Project[]> {
    const params = new URLSearchParams();
    if (status) params.append('status', status.toString());
    
    const response = await fetch(`${BASE_URL}/v1/freelancers/${freelancerId}/projects?${params}`, {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
      },
    });
    
    if (!response.ok) {
      throw new Error('Failed to fetch freelancer projects');
    }
    
    const data = await response.json();
    return data.projects || [];
  },

  // Assign project to freelancer (for clients)
  async assignProject(
    projectId: number,
    freelancerId: number
  ): Promise<{ message: string; success: boolean }> {
    const response = await fetch(`${BASE_URL}/v1/projects/${projectId}/assign`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
      },
      body: JSON.stringify({
        project_id: projectId,
        freelancer_id: freelancerId,
      }),
    });
    
    if (!response.ok) {
      throw new Error('Failed to assign project');
    }
    
    return response.json();
  },

  // Mark project as complete
  async markProjectComplete(
    projectId: number,
    freelancerId: number
  ): Promise<{ message: string; success: boolean }> {
    const response = await fetch(`${BASE_URL}/v1/projects/${projectId}/complete`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
      },
      body: JSON.stringify({
        project_id: projectId,
        freelancer_id: freelancerId,
      }),
    });
    
    if (!response.ok) {
      throw new Error('Failed to mark project as complete');
    }
    
    return response.json();
  },

  // Disable project (for clients)
  async disableProject(
    projectId: number,
    clientId: number
  ): Promise<{ message: string; success: boolean }> {
    const response = await fetch(`${BASE_URL}/v1/projects/${projectId}/disable`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
      },
      body: JSON.stringify({
        project_id: projectId,
        client_id: clientId,
      }),
    });
    
    if (!response.ok) {
      throw new Error('Failed to disable project');
    }
    
    return response.json();
  },

  // Delete project (for clients)
  async deleteProject(
    projectId: number,
    clientId: number
  ): Promise<{ message: string; success: boolean }> {
    const response = await fetch(`${BASE_URL}/v1/projects/${projectId}`, {
      method: 'DELETE', 
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
      },
    });
    
    if (!response.ok) {
      throw new Error('Failed to delete project');
    }
    
    return response.json();
  },

  // Get project bids (for clients)
  async getProjectBids(
    projectId: number,
    searchQuery?: string,
    status?: ApplicationStatus
  ): Promise<{
    bids: Application[];
    success: boolean;
    message: string;
    total_bids: number;
    pending_review: number;
    shortlisted: number;
    accepted: number;
  }> {
    const params = new URLSearchParams();
    if (searchQuery) params.append('search_query', searchQuery);
    if (status) params.append('status', status.toString());

    const response = await fetch(`${BASE_URL}/v1/projects/${projectId}/bids?${params}`, {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
      },
    });
    
    if (!response.ok) {
      throw new Error('Failed to fetch project bids');
    }
    
    return response.json();
  },

  // Get project details
  async getProjectDetails(projectId: number): Promise<{
    project: Project;
    success: boolean;
    message: string;
  }> {
    const response = await fetch(`${BASE_URL}/v1/projects/${projectId}`, {
      headers: {
        'Content-Type': 'application/json', 
        'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
      },
    });
    
    if (!response.ok) {
      throw new Error('Failed to fetch project details');
    }
    
    return response.json();
  },

  // Update project (for clients)
  async updateProject(
    projectId: number,
    updateData: Partial<{
      title: string;
      description: string;
      minimum_budget: number;
      maximum_budget: number;
      deadline: string;
      project_type: string;
      budget_type: string;
      subrole_required: SubRole;
      bid_coin_requirement: number;
      required_skills: string[];
      expected_duration: string;
      experience_level: string;
      location_preference: string;
      require_portfolio: boolean;
      verified_freelancers_only: boolean;
      attachments: string[];
      priority: string;
    }>
  ): Promise<{ message: string; success: boolean }> {
    const response = await fetch(`${BASE_URL}/v1/projects/${projectId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
      },
      body: JSON.stringify({
        project_id: projectId,
        ...updateData,
      }),
    });
    
    if (!response.ok) {
      throw new Error('Failed to update project');
    }
    
    return response.json();
  },
};

// Helper functions
export const getSubRoleName = (subrole: SubRole): string => {
  switch (subrole) {
    case SubRole.TECHNICAL_WRITER:
      return 'Technical Writer';
    case SubRole.WEB_CONTENT_WRITER:
      return 'Web Content Writer';
    case SubRole.COPYWRITER:
      return 'Copywriter';
    case SubRole.GRAPHIC_DESIGNER:
      return 'Graphic Designer';
    case SubRole.DEVELOPER:
      return 'Developer';
    default:
      return 'Unspecified';
  }
};

export const getStatusName = (status: ProjectStatus): string => {
  switch (status) {
    case ProjectStatus.OPEN:
      return 'Open';
    case ProjectStatus.IN_PROGRESS:
      return 'In Progress';
    case ProjectStatus.COMPLETED:
      return 'Completed';
    case ProjectStatus.APPROVED:
      return 'Approved';
    case ProjectStatus.CANCELLED:
      return 'Cancelled';
    case ProjectStatus.DISABLED:
      return 'Disabled';
    default:
      return 'Unknown';
  }
};

export const formatDeadline = (deadline: string): string => {
  const deadlineDate = new Date(deadline);
  const now = new Date();
  const diffTime = deadlineDate.getTime() - now.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  if (diffDays === 1) return '1 day';
  if (diffDays > 1) return `${diffDays} days`;
  if (diffDays === 0) return 'Today';
  return 'Overdue';
};
