export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instanciate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "12.2.3 (519615d)"
  }
  public: {
    Tables: {
      allowance_types: {
        Row: {
          company_id: string
          created_at: string
          description: string | null
          id: string
          include_in_eis: boolean | null
          include_in_epf: boolean | null
          include_in_hrdc: boolean | null
          include_in_socso: boolean | null
          is_active: boolean | null
          is_taxable: boolean | null
          name: string
          updated_at: string
        }
        Insert: {
          company_id: string
          created_at?: string
          description?: string | null
          id?: string
          include_in_eis?: boolean | null
          include_in_epf?: boolean | null
          include_in_hrdc?: boolean | null
          include_in_socso?: boolean | null
          is_active?: boolean | null
          is_taxable?: boolean | null
          name: string
          updated_at?: string
        }
        Update: {
          company_id?: string
          created_at?: string
          description?: string | null
          id?: string
          include_in_eis?: boolean | null
          include_in_epf?: boolean | null
          include_in_hrdc?: boolean | null
          include_in_socso?: boolean | null
          is_active?: boolean | null
          is_taxable?: boolean | null
          name?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "allowance_types_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      approval_actions: {
        Row: {
          action: string
          actioned_at: string
          approver_user_id: string
          comments: string | null
          id: string
          request_id: string
          step_order: number
        }
        Insert: {
          action: string
          actioned_at?: string
          approver_user_id: string
          comments?: string | null
          id?: string
          request_id: string
          step_order: number
        }
        Update: {
          action?: string
          actioned_at?: string
          approver_user_id?: string
          comments?: string | null
          id?: string
          request_id?: string
          step_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "approval_actions_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "attendance_approval_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      approval_workflow_steps: {
        Row: {
          approver_user_id: string
          created_at: string
          id: string
          is_required: boolean
          step_order: number
          workflow_id: string
        }
        Insert: {
          approver_user_id: string
          created_at?: string
          id?: string
          is_required?: boolean
          step_order: number
          workflow_id: string
        }
        Update: {
          approver_user_id?: string
          created_at?: string
          id?: string
          is_required?: boolean
          step_order?: number
          workflow_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "approval_workflow_steps_workflow_id_fkey"
            columns: ["workflow_id"]
            isOneToOne: false
            referencedRelation: "approval_workflows"
            referencedColumns: ["id"]
          },
        ]
      }
      approval_workflows: {
        Row: {
          company_id: string
          created_at: string
          created_by: string
          id: string
          is_active: boolean
          request_type: string
          updated_at: string
          workflow_name: string
        }
        Insert: {
          company_id: string
          created_at?: string
          created_by: string
          id?: string
          is_active?: boolean
          request_type: string
          updated_at?: string
          workflow_name: string
        }
        Update: {
          company_id?: string
          created_at?: string
          created_by?: string
          id?: string
          is_active?: boolean
          request_type?: string
          updated_at?: string
          workflow_name?: string
        }
        Relationships: []
      }
      attendance_activity_changes: {
        Row: {
          attendance_record_id: string
          changed_at: string
          changed_by: string
          company_id: string
          id: string
          new_activity: string
          notes: string | null
          old_activity: string
          user_id: string
        }
        Insert: {
          attendance_record_id: string
          changed_at?: string
          changed_by: string
          company_id: string
          id?: string
          new_activity: string
          notes?: string | null
          old_activity: string
          user_id: string
        }
        Update: {
          attendance_record_id?: string
          changed_at?: string
          changed_by?: string
          company_id?: string
          id?: string
          new_activity?: string
          notes?: string | null
          old_activity?: string
          user_id?: string
        }
        Relationships: []
      }
      attendance_approval_requests: {
        Row: {
          company_id: string
          completed_at: string | null
          created_at: string
          current_step: number
          id: string
          reason: string | null
          request_data: Json
          request_type: string
          requester_user_id: string
          status: string
          updated_at: string
          workflow_id: string
        }
        Insert: {
          company_id: string
          completed_at?: string | null
          created_at?: string
          current_step?: number
          id?: string
          reason?: string | null
          request_data: Json
          request_type: string
          requester_user_id: string
          status?: string
          updated_at?: string
          workflow_id: string
        }
        Update: {
          company_id?: string
          completed_at?: string | null
          created_at?: string
          current_step?: number
          id?: string
          reason?: string | null
          request_data?: Json
          request_type?: string
          requester_user_id?: string
          status?: string
          updated_at?: string
          workflow_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "attendance_approval_requests_workflow_id_fkey"
            columns: ["workflow_id"]
            isOneToOne: false
            referencedRelation: "approval_workflows"
            referencedColumns: ["id"]
          },
        ]
      }
      attendance_records: {
        Row: {
          activity_type: string | null
          break_end_time: string | null
          break_start_time: string | null
          clock_in_time: string | null
          clock_out_time: string | null
          company_id: string | null
          created_at: string | null
          id: string
          location_address: string | null
          location_lat: number | null
          location_lng: number | null
          notes: string | null
          status: string | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          activity_type?: string | null
          break_end_time?: string | null
          break_start_time?: string | null
          clock_in_time?: string | null
          clock_out_time?: string | null
          company_id?: string | null
          created_at?: string | null
          id?: string
          location_address?: string | null
          location_lat?: number | null
          location_lng?: number | null
          notes?: string | null
          status?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          activity_type?: string | null
          break_end_time?: string | null
          break_start_time?: string | null
          clock_in_time?: string | null
          clock_out_time?: string | null
          company_id?: string | null
          created_at?: string | null
          id?: string
          location_address?: string | null
          location_lat?: number | null
          location_lng?: number | null
          notes?: string | null
          status?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "attendance_records_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      companies: {
        Row: {
          address: string | null
          city: string | null
          code: string
          country: string | null
          created_at: string | null
          created_by: string | null
          description: string | null
          email: string | null
          id: string
          is_active: boolean | null
          logo_url: string | null
          name: string
          phone: string | null
          postcode: string | null
          registration_number: string | null
          settings: Json | null
          state: string | null
          tax_number: string | null
          updated_at: string | null
          website: string | null
        }
        Insert: {
          address?: string | null
          city?: string | null
          code: string
          country?: string | null
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          email?: string | null
          id?: string
          is_active?: boolean | null
          logo_url?: string | null
          name: string
          phone?: string | null
          postcode?: string | null
          registration_number?: string | null
          settings?: Json | null
          state?: string | null
          tax_number?: string | null
          updated_at?: string | null
          website?: string | null
        }
        Update: {
          address?: string | null
          city?: string | null
          code?: string
          country?: string | null
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          email?: string | null
          id?: string
          is_active?: boolean | null
          logo_url?: string | null
          name?: string
          phone?: string | null
          postcode?: string | null
          registration_number?: string | null
          settings?: Json | null
          state?: string | null
          tax_number?: string | null
          updated_at?: string | null
          website?: string | null
        }
        Relationships: []
      }
      company_users: {
        Row: {
          company_id: string
          created_by: string | null
          id: string
          is_active: boolean | null
          joined_at: string | null
          role: string
          user_id: string
        }
        Insert: {
          company_id: string
          created_by?: string | null
          id?: string
          is_active?: boolean | null
          joined_at?: string | null
          role?: string
          user_id: string
        }
        Update: {
          company_id?: string
          created_by?: string | null
          id?: string
          is_active?: boolean | null
          joined_at?: string | null
          role?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "company_users_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      demo_requests: {
        Row: {
          company_name: string
          company_registration_number: string | null
          contact_name: string
          created_at: string
          email: string
          id: string
          notes: string | null
          phone_number: string
          phone_verified: boolean | null
          status: string | null
          updated_at: string
        }
        Insert: {
          company_name: string
          company_registration_number?: string | null
          contact_name: string
          created_at?: string
          email: string
          id?: string
          notes?: string | null
          phone_number: string
          phone_verified?: boolean | null
          status?: string | null
          updated_at?: string
        }
        Update: {
          company_name?: string
          company_registration_number?: string | null
          contact_name?: string
          created_at?: string
          email?: string
          id?: string
          notes?: string | null
          phone_number?: string
          phone_verified?: boolean | null
          status?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      eis_rates: {
        Row: {
          contribution_type: string | null
          created_at: string | null
          employee_contribution: number | null
          employer_contribution: number | null
          id: number
          salary_max: number | null
          salary_min: number
          total_contribution: number | null
        }
        Insert: {
          contribution_type?: string | null
          created_at?: string | null
          employee_contribution?: number | null
          employer_contribution?: number | null
          id?: number
          salary_max?: number | null
          salary_min: number
          total_contribution?: number | null
        }
        Update: {
          contribution_type?: string | null
          created_at?: string | null
          employee_contribution?: number | null
          employer_contribution?: number | null
          id?: number
          salary_max?: number | null
          salary_min?: number
          total_contribution?: number | null
        }
        Relationships: []
      }
      employee_activity_log: {
        Row: {
          action_type: string
          company_id: string | null
          description: string
          employee_id: string
          field_name: string | null
          id: string
          new_value: string | null
          old_value: string | null
          performed_at: string | null
          performed_by: string
          table_name: string
        }
        Insert: {
          action_type: string
          company_id?: string | null
          description: string
          employee_id: string
          field_name?: string | null
          id?: string
          new_value?: string | null
          old_value?: string | null
          performed_at?: string | null
          performed_by: string
          table_name: string
        }
        Update: {
          action_type?: string
          company_id?: string | null
          description?: string
          employee_id?: string
          field_name?: string | null
          id?: string
          new_value?: string | null
          old_value?: string | null
          performed_at?: string | null
          performed_by?: string
          table_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "employee_activity_log_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      employee_additional_reliefs: {
        Row: {
          company_id: string
          created_at: string
          employee_id: string
          id: string
          relief_amount: number
          relief_description: string | null
          relief_type: string
          updated_at: string
          year: number
        }
        Insert: {
          company_id: string
          created_at?: string
          employee_id: string
          id?: string
          relief_amount?: number
          relief_description?: string | null
          relief_type: string
          updated_at?: string
          year?: number
        }
        Update: {
          company_id?: string
          created_at?: string
          employee_id?: string
          id?: string
          relief_amount?: number
          relief_description?: string | null
          relief_type?: string
          updated_at?: string
          year?: number
        }
        Relationships: []
      }
      employee_credentials: {
        Row: {
          auth_user_id: string | null
          company_id: string | null
          created_at: string | null
          employee_id: string
          id: string
          is_active: boolean | null
          last_login: string | null
          password_changed_at: string | null
          requires_password_change: boolean | null
          updated_at: string | null
          username: string | null
        }
        Insert: {
          auth_user_id?: string | null
          company_id?: string | null
          created_at?: string | null
          employee_id: string
          id?: string
          is_active?: boolean | null
          last_login?: string | null
          password_changed_at?: string | null
          requires_password_change?: boolean | null
          updated_at?: string | null
          username?: string | null
        }
        Update: {
          auth_user_id?: string | null
          company_id?: string | null
          created_at?: string | null
          employee_id?: string
          id?: string
          is_active?: boolean | null
          last_login?: string | null
          password_changed_at?: string | null
          requires_password_change?: boolean | null
          updated_at?: string | null
          username?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "employee_credentials_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "employee_credentials_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: true
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
        ]
      }
      employee_levy_tracking: {
        Row: {
          company_id: string
          created_at: string
          current_month_levy: number
          employee_id: string
          id: string
          levy_type: string | null
          updated_at: string
          year: number
          ytd_levy: number
        }
        Insert: {
          company_id: string
          created_at?: string
          current_month_levy?: number
          employee_id: string
          id?: string
          levy_type?: string | null
          updated_at?: string
          year?: number
          ytd_levy?: number
        }
        Update: {
          company_id?: string
          created_at?: string
          current_month_levy?: number
          employee_id?: string
          id?: string
          levy_type?: string | null
          updated_at?: string
          year?: number
          ytd_levy?: number
        }
        Relationships: []
      }
      employee_notes: {
        Row: {
          category: string
          company_id: string | null
          content: string
          created_at: string | null
          created_by: string
          employee_id: string
          id: string
          is_confidential: boolean | null
          title: string
          updated_at: string | null
        }
        Insert: {
          category: string
          company_id?: string | null
          content: string
          created_at?: string | null
          created_by: string
          employee_id: string
          id?: string
          is_confidential?: boolean | null
          title: string
          updated_at?: string | null
        }
        Update: {
          category?: string
          company_id?: string | null
          content?: string
          created_at?: string | null
          created_by?: string
          employee_id?: string
          id?: string
          is_confidential?: boolean | null
          title?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "employee_notes_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "employee_notes_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
        ]
      }
      employee_registration_applications: {
        Row: {
          address: string | null
          application_data: Json | null
          city: string | null
          company_code: string
          created_at: string
          date_of_birth: string | null
          department: string | null
          email: string
          emergency_contact_name: string | null
          emergency_contact_phone: string | null
          emergency_contact_relation: string | null
          full_name: string
          gender: string | null
          ic_number: string | null
          id: string
          job_title: string | null
          marital_status: string | null
          nationality: string | null
          passport_number: string | null
          phone: string | null
          postcode: string | null
          race: string | null
          religion: string | null
          review_notes: string | null
          reviewed_by: string | null
          state: string | null
          status: string | null
          updated_at: string
        }
        Insert: {
          address?: string | null
          application_data?: Json | null
          city?: string | null
          company_code: string
          created_at?: string
          date_of_birth?: string | null
          department?: string | null
          email: string
          emergency_contact_name?: string | null
          emergency_contact_phone?: string | null
          emergency_contact_relation?: string | null
          full_name: string
          gender?: string | null
          ic_number?: string | null
          id?: string
          job_title?: string | null
          marital_status?: string | null
          nationality?: string | null
          passport_number?: string | null
          phone?: string | null
          postcode?: string | null
          race?: string | null
          religion?: string | null
          review_notes?: string | null
          reviewed_by?: string | null
          state?: string | null
          status?: string | null
          updated_at?: string
        }
        Update: {
          address?: string | null
          application_data?: Json | null
          city?: string | null
          company_code?: string
          created_at?: string
          date_of_birth?: string | null
          department?: string | null
          email?: string
          emergency_contact_name?: string | null
          emergency_contact_phone?: string | null
          emergency_contact_relation?: string | null
          full_name?: string
          gender?: string | null
          ic_number?: string | null
          id?: string
          job_title?: string | null
          marital_status?: string | null
          nationality?: string | null
          passport_number?: string | null
          phone?: string | null
          postcode?: string | null
          race?: string | null
          religion?: string | null
          review_notes?: string | null
          reviewed_by?: string | null
          state?: string | null
          status?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      employee_skills: {
        Row: {
          certification_details: string | null
          company_id: string | null
          created_at: string | null
          employee_id: string
          id: string
          is_certified: boolean | null
          proficiency_level: string | null
          skill_name: string
          updated_at: string | null
          years_of_experience: number | null
        }
        Insert: {
          certification_details?: string | null
          company_id?: string | null
          created_at?: string | null
          employee_id: string
          id?: string
          is_certified?: boolean | null
          proficiency_level?: string | null
          skill_name: string
          updated_at?: string | null
          years_of_experience?: number | null
        }
        Update: {
          certification_details?: string | null
          company_id?: string | null
          created_at?: string | null
          employee_id?: string
          id?: string
          is_certified?: boolean | null
          proficiency_level?: string | null
          skill_name?: string
          updated_at?: string | null
          years_of_experience?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "employee_skills_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "employee_skills_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
        ]
      }
      employee_training: {
        Row: {
          certificate_number: string | null
          company_id: string | null
          completion_date: string | null
          created_at: string | null
          employee_id: string
          expiry_date: string | null
          id: string
          notes: string | null
          provider: string | null
          status: string | null
          training_name: string
          updated_at: string | null
        }
        Insert: {
          certificate_number?: string | null
          company_id?: string | null
          completion_date?: string | null
          created_at?: string | null
          employee_id: string
          expiry_date?: string | null
          id?: string
          notes?: string | null
          provider?: string | null
          status?: string | null
          training_name: string
          updated_at?: string | null
        }
        Update: {
          certificate_number?: string | null
          company_id?: string | null
          completion_date?: string | null
          created_at?: string | null
          employee_id?: string
          expiry_date?: string | null
          id?: string
          notes?: string | null
          provider?: string | null
          status?: string | null
          training_name?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "employee_training_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "employee_training_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
        ]
      }
      employee_work_experience: {
        Row: {
          achievements: string | null
          company_id: string | null
          company_name: string
          created_at: string | null
          employee_id: string
          end_date: string | null
          id: string
          is_current_position: boolean | null
          position: string
          reason_for_leaving: string | null
          responsibilities: string | null
          start_date: string
          updated_at: string | null
        }
        Insert: {
          achievements?: string | null
          company_id?: string | null
          company_name: string
          created_at?: string | null
          employee_id: string
          end_date?: string | null
          id?: string
          is_current_position?: boolean | null
          position: string
          reason_for_leaving?: string | null
          responsibilities?: string | null
          start_date: string
          updated_at?: string | null
        }
        Update: {
          achievements?: string | null
          company_id?: string | null
          company_name?: string
          created_at?: string | null
          employee_id?: string
          end_date?: string | null
          id?: string
          is_current_position?: boolean | null
          position?: string
          reason_for_leaving?: string | null
          responsibilities?: string | null
          start_date?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "employee_work_experience_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "employee_work_experience_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
        ]
      }
      employee_ytd_tracking: {
        Row: {
          company_id: string | null
          created_at: string | null
          employee_id: string
          id: string
          last_updated: string | null
          months_worked: number | null
          year: number
          ytd_epf_employee: number | null
          ytd_epf_employer: number | null
          ytd_income: number | null
          ytd_mtd: number | null
          ytd_zakat: number | null
        }
        Insert: {
          company_id?: string | null
          created_at?: string | null
          employee_id: string
          id?: string
          last_updated?: string | null
          months_worked?: number | null
          year: number
          ytd_epf_employee?: number | null
          ytd_epf_employer?: number | null
          ytd_income?: number | null
          ytd_mtd?: number | null
          ytd_zakat?: number | null
        }
        Update: {
          company_id?: string | null
          created_at?: string | null
          employee_id?: string
          id?: string
          last_updated?: string | null
          months_worked?: number | null
          year?: number
          ytd_epf_employee?: number | null
          ytd_epf_employer?: number | null
          ytd_income?: number | null
          ytd_mtd?: number | null
          ytd_zakat?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "fk_employee_ytd_tracking_company_id"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fk_employee_ytd_tracking_employee_id"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
        ]
      }
      employees: {
        Row: {
          account_number: string | null
          address: string | null
          allowances: number | null
          bank_name: string | null
          basic_salary: number | null
          children_count: number | null
          children_studying_8k: number | null
          city: string | null
          company_id: string | null
          created_at: string
          created_by: string | null
          current_additional_income: number | null
          current_additional_reliefs: number | null
          current_bik: number | null
          current_month_levy: number | null
          current_month_mtd: number | null
          current_month_socso: number | null
          date_of_birth: string | null
          department: string
          disabled_children: number | null
          disabled_children_studying: number | null
          eis_number: string | null
          eis_rate: number | null
          email: string | null
          emergency_contact_name: string | null
          emergency_contact_phone: string | null
          emergency_contact_relation: string | null
          employee_category:
            | Database["public"]["Enums"]["employee_category"]
            | null
          employee_id: string | null
          employment_type: string | null
          epf_accumulated_ytd: number | null
          epf_age_group: string | null
          epf_category: string | null
          epf_category_override: boolean | null
          epf_current_month: number | null
          epf_monthly_contribution: number | null
          epf_number: string | null
          epf_rate: number | null
          epf_registration_date: string | null
          full_name: string
          gender: string | null
          hrdc_rate: number | null
          ic_number: string | null
          id: string
          is_disabled: boolean | null
          is_married: boolean | null
          job_title: string
          marital_status: string | null
          monthly_allowance: number | null
          months_worked: number | null
          mtd_accumulated: number | null
          mtd_accumulated_ytd: number | null
          nationality: string | null
          number_of_children: number | null
          passport_number: string | null
          phone: string | null
          postcode: string | null
          probation_period: number | null
          race: string | null
          religion: string | null
          remaining_months: number | null
          reporting_manager: string | null
          resident_status: string | null
          socso_category: string | null
          socso_number: string | null
          special_category: string | null
          spouse_is_disabled: boolean | null
          spouse_is_working: boolean | null
          start_date: string
          state: string | null
          statutory_notes: string | null
          tax_category: string | null
          tax_exemption_status: string | null
          tax_number: string | null
          updated_at: string
          voluntary_epf: number | null
          work_location: string | null
          year_to_date_mtd: number | null
          ytd_additional_reliefs: number | null
          ytd_levy: number | null
          ytd_mtd: number | null
          ytd_salary: number | null
          ytd_socso: number | null
          zakat_accumulated: number | null
          zakat_accumulated_ytd: number | null
          zakat_amount: number | null
          zakat_current_month: number | null
        }
        Insert: {
          account_number?: string | null
          address?: string | null
          allowances?: number | null
          bank_name?: string | null
          basic_salary?: number | null
          children_count?: number | null
          children_studying_8k?: number | null
          city?: string | null
          company_id?: string | null
          created_at?: string
          created_by?: string | null
          current_additional_income?: number | null
          current_additional_reliefs?: number | null
          current_bik?: number | null
          current_month_levy?: number | null
          current_month_mtd?: number | null
          current_month_socso?: number | null
          date_of_birth?: string | null
          department: string
          disabled_children?: number | null
          disabled_children_studying?: number | null
          eis_number?: string | null
          eis_rate?: number | null
          email?: string | null
          emergency_contact_name?: string | null
          emergency_contact_phone?: string | null
          emergency_contact_relation?: string | null
          employee_category?:
            | Database["public"]["Enums"]["employee_category"]
            | null
          employee_id?: string | null
          employment_type?: string | null
          epf_accumulated_ytd?: number | null
          epf_age_group?: string | null
          epf_category?: string | null
          epf_category_override?: boolean | null
          epf_current_month?: number | null
          epf_monthly_contribution?: number | null
          epf_number?: string | null
          epf_rate?: number | null
          epf_registration_date?: string | null
          full_name: string
          gender?: string | null
          hrdc_rate?: number | null
          ic_number?: string | null
          id?: string
          is_disabled?: boolean | null
          is_married?: boolean | null
          job_title: string
          marital_status?: string | null
          monthly_allowance?: number | null
          months_worked?: number | null
          mtd_accumulated?: number | null
          mtd_accumulated_ytd?: number | null
          nationality?: string | null
          number_of_children?: number | null
          passport_number?: string | null
          phone?: string | null
          postcode?: string | null
          probation_period?: number | null
          race?: string | null
          religion?: string | null
          remaining_months?: number | null
          reporting_manager?: string | null
          resident_status?: string | null
          socso_category?: string | null
          socso_number?: string | null
          special_category?: string | null
          spouse_is_disabled?: boolean | null
          spouse_is_working?: boolean | null
          start_date: string
          state?: string | null
          statutory_notes?: string | null
          tax_category?: string | null
          tax_exemption_status?: string | null
          tax_number?: string | null
          updated_at?: string
          voluntary_epf?: number | null
          work_location?: string | null
          year_to_date_mtd?: number | null
          ytd_additional_reliefs?: number | null
          ytd_levy?: number | null
          ytd_mtd?: number | null
          ytd_salary?: number | null
          ytd_socso?: number | null
          zakat_accumulated?: number | null
          zakat_accumulated_ytd?: number | null
          zakat_amount?: number | null
          zakat_current_month?: number | null
        }
        Update: {
          account_number?: string | null
          address?: string | null
          allowances?: number | null
          bank_name?: string | null
          basic_salary?: number | null
          children_count?: number | null
          children_studying_8k?: number | null
          city?: string | null
          company_id?: string | null
          created_at?: string
          created_by?: string | null
          current_additional_income?: number | null
          current_additional_reliefs?: number | null
          current_bik?: number | null
          current_month_levy?: number | null
          current_month_mtd?: number | null
          current_month_socso?: number | null
          date_of_birth?: string | null
          department?: string
          disabled_children?: number | null
          disabled_children_studying?: number | null
          eis_number?: string | null
          eis_rate?: number | null
          email?: string | null
          emergency_contact_name?: string | null
          emergency_contact_phone?: string | null
          emergency_contact_relation?: string | null
          employee_category?:
            | Database["public"]["Enums"]["employee_category"]
            | null
          employee_id?: string | null
          employment_type?: string | null
          epf_accumulated_ytd?: number | null
          epf_age_group?: string | null
          epf_category?: string | null
          epf_category_override?: boolean | null
          epf_current_month?: number | null
          epf_monthly_contribution?: number | null
          epf_number?: string | null
          epf_rate?: number | null
          epf_registration_date?: string | null
          full_name?: string
          gender?: string | null
          hrdc_rate?: number | null
          ic_number?: string | null
          id?: string
          is_disabled?: boolean | null
          is_married?: boolean | null
          job_title?: string
          marital_status?: string | null
          monthly_allowance?: number | null
          months_worked?: number | null
          mtd_accumulated?: number | null
          mtd_accumulated_ytd?: number | null
          nationality?: string | null
          number_of_children?: number | null
          passport_number?: string | null
          phone?: string | null
          postcode?: string | null
          probation_period?: number | null
          race?: string | null
          religion?: string | null
          remaining_months?: number | null
          reporting_manager?: string | null
          resident_status?: string | null
          socso_category?: string | null
          socso_number?: string | null
          special_category?: string | null
          spouse_is_disabled?: boolean | null
          spouse_is_working?: boolean | null
          start_date?: string
          state?: string | null
          statutory_notes?: string | null
          tax_category?: string | null
          tax_exemption_status?: string | null
          tax_number?: string | null
          updated_at?: string
          voluntary_epf?: number | null
          work_location?: string | null
          year_to_date_mtd?: number | null
          ytd_additional_reliefs?: number | null
          ytd_levy?: number | null
          ytd_mtd?: number | null
          ytd_salary?: number | null
          ytd_socso?: number | null
          zakat_accumulated?: number | null
          zakat_accumulated_ytd?: number | null
          zakat_amount?: number | null
          zakat_current_month?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "employees_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      epf_a: {
        Row: {
          contribution_type: string | null
          created_at: string | null
          employee_contribution: number | null
          employer_contribution: number | null
          id: number
          salary_max: number | null
          salary_min: number
          total_contribution: number | null
        }
        Insert: {
          contribution_type?: string | null
          created_at?: string | null
          employee_contribution?: number | null
          employer_contribution?: number | null
          id?: number
          salary_max?: number | null
          salary_min: number
          total_contribution?: number | null
        }
        Update: {
          contribution_type?: string | null
          created_at?: string | null
          employee_contribution?: number | null
          employer_contribution?: number | null
          id?: number
          salary_max?: number | null
          salary_min?: number
          total_contribution?: number | null
        }
        Relationships: []
      }
      epf_b: {
        Row: {
          contribution_type: string | null
          created_at: string | null
          employee_contribution: number | null
          employer_contribution: number | null
          id: number
          salary_max: number | null
          salary_min: number
          total_contribution: number | null
        }
        Insert: {
          contribution_type?: string | null
          created_at?: string | null
          employee_contribution?: number | null
          employer_contribution?: number | null
          id?: number
          salary_max?: number | null
          salary_min: number
          total_contribution?: number | null
        }
        Update: {
          contribution_type?: string | null
          created_at?: string | null
          employee_contribution?: number | null
          employer_contribution?: number | null
          id?: number
          salary_max?: number | null
          salary_min?: number
          total_contribution?: number | null
        }
        Relationships: []
      }
      epf_c: {
        Row: {
          contribution_type: string | null
          created_at: string | null
          employee_contribution: number | null
          employer_contribution: number | null
          id: number
          salary_max: number | null
          salary_min: number
          total_contribution: number | null
        }
        Insert: {
          contribution_type?: string | null
          created_at?: string | null
          employee_contribution?: number | null
          employer_contribution?: number | null
          id?: number
          salary_max?: number | null
          salary_min: number
          total_contribution?: number | null
        }
        Update: {
          contribution_type?: string | null
          created_at?: string | null
          employee_contribution?: number | null
          employer_contribution?: number | null
          id?: number
          salary_max?: number | null
          salary_min?: number
          total_contribution?: number | null
        }
        Relationships: []
      }
      epf_d: {
        Row: {
          contribution_type: string | null
          created_at: string | null
          employee_contribution: number | null
          employer_contribution: number | null
          id: number
          salary_max: number | null
          salary_min: number
          total_contribution: number | null
        }
        Insert: {
          contribution_type?: string | null
          created_at?: string | null
          employee_contribution?: number | null
          employer_contribution?: number | null
          id?: number
          salary_max?: number | null
          salary_min: number
          total_contribution?: number | null
        }
        Update: {
          contribution_type?: string | null
          created_at?: string | null
          employee_contribution?: number | null
          employer_contribution?: number | null
          id?: number
          salary_max?: number | null
          salary_min?: number
          total_contribution?: number | null
        }
        Relationships: []
      }
      epf_e: {
        Row: {
          contribution_type: string | null
          created_at: string | null
          employee_contribution: number | null
          employer_contribution: number | null
          id: number
          salary_max: number | null
          salary_min: number
          total_contribution: number | null
        }
        Insert: {
          contribution_type?: string | null
          created_at?: string | null
          employee_contribution?: number | null
          employer_contribution?: number | null
          id?: number
          salary_max?: number | null
          salary_min: number
          total_contribution?: number | null
        }
        Update: {
          contribution_type?: string | null
          created_at?: string | null
          employee_contribution?: number | null
          employer_contribution?: number | null
          id?: number
          salary_max?: number | null
          salary_min?: number
          total_contribution?: number | null
        }
        Relationships: []
      }
      leave_requests: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          company_id: string | null
          created_at: string | null
          days_requested: number
          end_date: string
          id: string
          leave_type: string
          reason: string | null
          rejection_reason: string | null
          start_date: string
          status: string | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          company_id?: string | null
          created_at?: string | null
          days_requested: number
          end_date: string
          id?: string
          leave_type: string
          reason?: string | null
          rejection_reason?: string | null
          start_date: string
          status?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          company_id?: string | null
          created_at?: string | null
          days_requested?: number
          end_date?: string
          id?: string
          leave_type?: string
          reason?: string | null
          rejection_reason?: string | null
          start_date?: string
          status?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "leave_requests_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      mtd_records: {
        Row: {
          additional_remuneration: number | null
          allowable_deductions: number | null
          created_at: string
          employee_id: string
          epf_contribution: number | null
          gross_salary: number
          id: string
          month: number
          mtd_amount: number | null
          updated_at: string
          year: number
          ytd_epf: number | null
          ytd_gross: number | null
          ytd_mtd: number | null
          ytd_zakat: number | null
          zakat_amount: number | null
        }
        Insert: {
          additional_remuneration?: number | null
          allowable_deductions?: number | null
          created_at?: string
          employee_id: string
          epf_contribution?: number | null
          gross_salary?: number
          id?: string
          month: number
          mtd_amount?: number | null
          updated_at?: string
          year: number
          ytd_epf?: number | null
          ytd_gross?: number | null
          ytd_mtd?: number | null
          ytd_zakat?: number | null
          zakat_amount?: number | null
        }
        Update: {
          additional_remuneration?: number | null
          allowable_deductions?: number | null
          created_at?: string
          employee_id?: string
          epf_contribution?: number | null
          gross_salary?: number
          id?: string
          month?: number
          mtd_amount?: number | null
          updated_at?: string
          year?: number
          ytd_epf?: number | null
          ytd_gross?: number | null
          ytd_mtd?: number | null
          ytd_zakat?: number | null
          zakat_amount?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "mtd_records_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
        ]
      }
      mtd_tax_brackets_2025: {
        Row: {
          chargeable_income_max: number | null
          chargeable_income_min: number
          created_at: string | null
          id: number
          rate_type: string
          tax_rate: number
        }
        Insert: {
          chargeable_income_max?: number | null
          chargeable_income_min: number
          created_at?: string | null
          id?: number
          rate_type: string
          tax_rate: number
        }
        Update: {
          chargeable_income_max?: number | null
          chargeable_income_min?: number
          created_at?: string | null
          id?: number
          rate_type?: string
          tax_rate?: number
        }
        Relationships: []
      }
      notifications: {
        Row: {
          company_id: string | null
          created_at: string
          expires_at: string | null
          id: string
          is_read: boolean | null
          message: string
          priority: string | null
          reference_id: string | null
          reference_type: string | null
          title: string
          type: string
          user_id: string | null
        }
        Insert: {
          company_id?: string | null
          created_at?: string
          expires_at?: string | null
          id?: string
          is_read?: boolean | null
          message: string
          priority?: string | null
          reference_id?: string | null
          reference_type?: string | null
          title: string
          type: string
          user_id?: string | null
        }
        Update: {
          company_id?: string | null
          created_at?: string
          expires_at?: string | null
          id?: string
          is_read?: boolean | null
          message?: string
          priority?: string | null
          reference_id?: string | null
          reference_type?: string | null
          title?: string
          type?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "notifications_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      onboarding_applications: {
        Row: {
          account_number: string | null
          address: string | null
          allowances: number | null
          application_data: Json | null
          bank_name: string | null
          basic_salary: number | null
          city: string | null
          company_id: string | null
          created_at: string
          date_of_birth: string | null
          department: string
          eis_number: string | null
          email: string | null
          emergency_contact_name: string | null
          emergency_contact_phone: string | null
          emergency_contact_relation: string | null
          employee_id: string | null
          employment_type: string | null
          epf_number: string | null
          full_name: string
          gender: string | null
          ic_number: string | null
          id: string
          job_title: string
          marital_status: string | null
          nationality: string | null
          passport_number: string | null
          phone: string | null
          postcode: string | null
          probation_period: number | null
          race: string | null
          religion: string | null
          reporting_manager: string | null
          reviewed_by: string | null
          socso_number: string | null
          start_date: string
          state: string | null
          status: string | null
          submitted_by: string | null
          tax_number: string | null
          updated_at: string
          work_location: string | null
        }
        Insert: {
          account_number?: string | null
          address?: string | null
          allowances?: number | null
          application_data?: Json | null
          bank_name?: string | null
          basic_salary?: number | null
          city?: string | null
          company_id?: string | null
          created_at?: string
          date_of_birth?: string | null
          department: string
          eis_number?: string | null
          email?: string | null
          emergency_contact_name?: string | null
          emergency_contact_phone?: string | null
          emergency_contact_relation?: string | null
          employee_id?: string | null
          employment_type?: string | null
          epf_number?: string | null
          full_name: string
          gender?: string | null
          ic_number?: string | null
          id?: string
          job_title: string
          marital_status?: string | null
          nationality?: string | null
          passport_number?: string | null
          phone?: string | null
          postcode?: string | null
          probation_period?: number | null
          race?: string | null
          religion?: string | null
          reporting_manager?: string | null
          reviewed_by?: string | null
          socso_number?: string | null
          start_date: string
          state?: string | null
          status?: string | null
          submitted_by?: string | null
          tax_number?: string | null
          updated_at?: string
          work_location?: string | null
        }
        Update: {
          account_number?: string | null
          address?: string | null
          allowances?: number | null
          application_data?: Json | null
          bank_name?: string | null
          basic_salary?: number | null
          city?: string | null
          company_id?: string | null
          created_at?: string
          date_of_birth?: string | null
          department?: string
          eis_number?: string | null
          email?: string | null
          emergency_contact_name?: string | null
          emergency_contact_phone?: string | null
          emergency_contact_relation?: string | null
          employee_id?: string | null
          employment_type?: string | null
          epf_number?: string | null
          full_name?: string
          gender?: string | null
          ic_number?: string | null
          id?: string
          job_title?: string
          marital_status?: string | null
          nationality?: string | null
          passport_number?: string | null
          phone?: string | null
          postcode?: string | null
          probation_period?: number | null
          race?: string | null
          religion?: string | null
          reporting_manager?: string | null
          reviewed_by?: string | null
          socso_number?: string | null
          start_date?: string
          state?: string | null
          status?: string | null
          submitted_by?: string | null
          tax_number?: string | null
          updated_at?: string
          work_location?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "onboarding_applications_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      payroll_entries: {
        Row: {
          allowances: Json | null
          basic_salary: number
          bonus: number | null
          commission: number | null
          created_at: string
          custom_columns: Json | null
          deductions: Json | null
          department: string | null
          employee_category: string | null
          employee_id: string
          employee_name: string | null
          gross_pay: number
          id: string
          mtd_deduction: number | null
          net_pay: number
          overtime_amount: number | null
          overtime_hours: number | null
          overtime_rate: number | null
          payroll_run_id: string
          python_calculation_details: Json | null
          statutory_deductions: Json | null
          tax_category: string | null
          updated_at: string
        }
        Insert: {
          allowances?: Json | null
          basic_salary?: number
          bonus?: number | null
          commission?: number | null
          created_at?: string
          custom_columns?: Json | null
          deductions?: Json | null
          department?: string | null
          employee_category?: string | null
          employee_id: string
          employee_name?: string | null
          gross_pay?: number
          id?: string
          mtd_deduction?: number | null
          net_pay?: number
          overtime_amount?: number | null
          overtime_hours?: number | null
          overtime_rate?: number | null
          payroll_run_id: string
          python_calculation_details?: Json | null
          statutory_deductions?: Json | null
          tax_category?: string | null
          updated_at?: string
        }
        Update: {
          allowances?: Json | null
          basic_salary?: number
          bonus?: number | null
          commission?: number | null
          created_at?: string
          custom_columns?: Json | null
          deductions?: Json | null
          department?: string | null
          employee_category?: string | null
          employee_id?: string
          employee_name?: string | null
          gross_pay?: number
          id?: string
          mtd_deduction?: number | null
          net_pay?: number
          overtime_amount?: number | null
          overtime_hours?: number | null
          overtime_rate?: number | null
          payroll_run_id?: string
          python_calculation_details?: Json | null
          statutory_deductions?: Json | null
          tax_category?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "payroll_entries_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payroll_entries_payroll_run_id_fkey"
            columns: ["payroll_run_id"]
            isOneToOne: false
            referencedRelation: "payroll_runs"
            referencedColumns: ["id"]
          },
        ]
      }
      payroll_runs: {
        Row: {
          company_id: string
          created_at: string
          created_by: string
          id: string
          notes: string | null
          pay_date: string | null
          pay_period_end: string
          pay_period_start: string
          run_name: string
          status: string
          total_deductions: number | null
          total_employees: number | null
          total_gross_pay: number | null
          total_net_pay: number | null
          updated_at: string
        }
        Insert: {
          company_id: string
          created_at?: string
          created_by: string
          id?: string
          notes?: string | null
          pay_date?: string | null
          pay_period_end: string
          pay_period_start: string
          run_name: string
          status?: string
          total_deductions?: number | null
          total_employees?: number | null
          total_gross_pay?: number | null
          total_net_pay?: number | null
          updated_at?: string
        }
        Update: {
          company_id?: string
          created_at?: string
          created_by?: string
          id?: string
          notes?: string | null
          pay_date?: string | null
          pay_period_end?: string
          pay_period_start?: string
          run_name?: string
          status?: string
          total_deductions?: number | null
          total_employees?: number | null
          total_gross_pay?: number | null
          total_net_pay?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "payroll_runs_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      phone_otp: {
        Row: {
          attempts: number | null
          created_at: string
          expires_at: string
          id: string
          otp_code: string
          phone_number: string
          verified: boolean | null
        }
        Insert: {
          attempts?: number | null
          created_at?: string
          expires_at: string
          id?: string
          otp_code: string
          phone_number: string
          verified?: boolean | null
        }
        Update: {
          attempts?: number | null
          created_at?: string
          expires_at?: string
          id?: string
          otp_code?: string
          phone_number?: string
          verified?: boolean | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string | null
          department: string | null
          email: string
          employee_id: string | null
          first_name: string | null
          hire_date: string | null
          id: string
          last_name: string | null
          phone: string | null
          position: string | null
          status: string | null
          updated_at: string | null
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string | null
          department?: string | null
          email: string
          employee_id?: string | null
          first_name?: string | null
          hire_date?: string | null
          id: string
          last_name?: string | null
          phone?: string | null
          position?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          avatar_url?: string | null
          created_at?: string | null
          department?: string | null
          email?: string
          employee_id?: string | null
          first_name?: string | null
          hire_date?: string | null
          id?: string
          last_name?: string | null
          phone?: string | null
          position?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      socso_category_1: {
        Row: {
          contribution_type: string | null
          created_at: string | null
          employee_contribution: number | null
          employer_contribution: number | null
          id: number
          salary_max: number | null
          salary_min: number
          total_contribution: number | null
        }
        Insert: {
          contribution_type?: string | null
          created_at?: string | null
          employee_contribution?: number | null
          employer_contribution?: number | null
          id?: number
          salary_max?: number | null
          salary_min: number
          total_contribution?: number | null
        }
        Update: {
          contribution_type?: string | null
          created_at?: string | null
          employee_contribution?: number | null
          employer_contribution?: number | null
          id?: number
          salary_max?: number | null
          salary_min?: number
          total_contribution?: number | null
        }
        Relationships: []
      }
      socso_category_2: {
        Row: {
          contribution_type: string | null
          created_at: string | null
          employee_contribution: number | null
          employer_contribution: number | null
          id: number
          salary_max: number | null
          salary_min: number
          total_contribution: number | null
        }
        Insert: {
          contribution_type?: string | null
          created_at?: string | null
          employee_contribution?: number | null
          employer_contribution?: number | null
          id?: number
          salary_max?: number | null
          salary_min: number
          total_contribution?: number | null
        }
        Update: {
          contribution_type?: string | null
          created_at?: string | null
          employee_contribution?: number | null
          employer_contribution?: number | null
          id?: number
          salary_max?: number | null
          salary_min?: number
          total_contribution?: number | null
        }
        Relationships: []
      }
      tax_brackets: {
        Row: {
          base_tax: number
          category: string
          created_at: string
          excess_over: number
          id: number
          max_income: number | null
          min_income: number
          rate: number
          updated_at: string
        }
        Insert: {
          base_tax?: number
          category: string
          created_at?: string
          excess_over?: number
          id?: number
          max_income?: number | null
          min_income: number
          rate: number
          updated_at?: string
        }
        Update: {
          base_tax?: number
          category?: string
          created_at?: string
          excess_over?: number
          id?: number
          max_income?: number | null
          min_income?: number
          rate?: number
          updated_at?: string
        }
        Relationships: []
      }
      tax_rate_brackets: {
        Row: {
          category: string
          created_at: string
          fixed_tax_before: number
          id: number
          is_active: boolean
          max_income: number | null
          min_income: number
          rate_percent: number
          tax_on_excess: boolean
          updated_at: string
        }
        Insert: {
          category: string
          created_at?: string
          fixed_tax_before?: number
          id?: number
          is_active?: boolean
          max_income?: number | null
          min_income: number
          rate_percent: number
          tax_on_excess?: boolean
          updated_at?: string
        }
        Update: {
          category?: string
          created_at?: string
          fixed_tax_before?: number
          id?: number
          is_active?: boolean
          max_income?: number | null
          min_income?: number
          rate_percent?: number
          tax_on_excess?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      tax_reliefs: {
        Row: {
          amount: number
          category: string | null
          created_at: string
          id: number
          relief_type: string
          updated_at: string
          year: number
        }
        Insert: {
          amount: number
          category?: string | null
          created_at?: string
          id?: number
          relief_type: string
          updated_at?: string
          year: number
        }
        Update: {
          amount?: number
          category?: string | null
          created_at?: string
          id?: number
          relief_type?: string
          updated_at?: string
          year?: number
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          assigned_at: string | null
          assigned_by: string | null
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          assigned_at?: string | null
          assigned_by?: string | null
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          assigned_at?: string | null
          assigned_by?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      auto_clock_out_employees_by_duration: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      cleanup_expired_otp: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      get_or_create_ytd_tracking: {
        Args: { p_employee_id: string; p_year: number; p_company_id: string }
        Returns: string
      }
      get_user_companies: {
        Args: { check_user_id: string }
        Returns: {
          company_id: string
          role: string
        }[]
      }
      get_user_role: {
        Args: { check_user_id: string }
        Returns: Database["public"]["Enums"]["app_role"]
      }
      user_has_company_access: {
        Args: { check_user_id: string; check_company_id: string }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "employee" | "hr_admin" | "company_admin"
      employee_category:
        | "RESIDENT"
        | "NON_RESIDENT"
        | "REP"
        | "KNOWLEDGE_WORKER"
        | "C_SUITE"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["employee", "hr_admin", "company_admin"],
      employee_category: [
        "RESIDENT",
        "NON_RESIDENT",
        "REP",
        "KNOWLEDGE_WORKER",
        "C_SUITE",
      ],
    },
  },
} as const
