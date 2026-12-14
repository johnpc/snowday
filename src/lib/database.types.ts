// This file was auto-generated. Do not edit.

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
      districts: {
        Row: {
          asos_station: string;
          ghcn_stations: string[];
          name: string;
          nws_zone: string;
          slug: string;
          state: string;
          time_zone: string;
        };
        Insert: {
          asos_station: string;
          ghcn_stations: string[];
          name: string;
          nws_zone: string;
          slug: string;
          state: string;
          time_zone: string;
        };
        Update: {
          asos_station?: string;
          ghcn_stations?: string[];
          name?: string;
          nws_zone?: string;
          slug?: string;
          state?: string;
          time_zone?: string;
        };
        Relationships: [];
      };
      school_days: {
        Row: {
          alert_event: string | null;
          alert_points: number;
          day: string;
          decision: string;
          decision_confidence: string | null;
          decision_note: string | null;
          decision_reason: string | null;
          decision_source: string | null;
          district_slug: string;
          id: number;
          min_f: number | null;
          min_wind_chill_f: number | null;
          prior_high_f: number | null;
          snow_depth_in: number | null;
          snow_in: number | null;
          weekday: number;
        };
        Insert: {
          alert_event?: string | null;
          alert_points?: number;
          day: string;
          decision: string;
          decision_confidence?: string | null;
          decision_note?: string | null;
          decision_reason?: string | null;
          decision_source?: string | null;
          district_slug: string;
          id?: never;
          min_f?: number | null;
          min_wind_chill_f?: number | null;
          prior_high_f?: number | null;
          snow_depth_in?: number | null;
          snow_in?: number | null;
          weekday: number;
        };
        Update: {
          alert_event?: string | null;
          alert_points?: number;
          day?: string;
          decision?: string;
          decision_confidence?: string | null;
          decision_note?: string | null;
          decision_reason?: string | null;
          decision_source?: string | null;
          district_slug?: string;
          id?: never;
          min_f?: number | null;
          min_wind_chill_f?: number | null;
          prior_high_f?: number | null;
          snow_depth_in?: number | null;
          snow_in?: number | null;
          weekday?: number;
        };
        Relationships: [
          {
            foreignKeyName: "school_days_district_slug_fkey";
            columns: ["district_slug"];
            isOneToOne: false;
            referencedRelation: "districts";
            referencedColumns: ["slug"];
          },
        ];
      };
    };
    Views: {
      history_coverage: {
        Row: {
          closed: number | null;
          delayed: number | null;
          district_slug: string | null;
          early_dismissal: number | null;
          remote: number | null;
          school_days: number | null;
          season_start: number | null;
          unknown: number | null;
        };
        Relationships: [
          {
            foreignKeyName: "school_days_district_slug_fkey";
            columns: ["district_slug"];
            isOneToOne: false;
            referencedRelation: "districts";
            referencedColumns: ["slug"];
          },
        ];
      };
    };
    Functions: {
      twin_days: {
        Args: {
          p_alert_points: number;
          p_complete_only?: boolean;
          p_district: string;
          p_include_unknown?: boolean;
          p_limit?: number;
          p_min_wind_chill_f: number;
          p_prior_high_f: number;
          p_snow_in: number;
          p_weekday: number;
        };
        Returns: {
          alert_event: string;
          alert_points: number;
          day: string;
          decision: string;
          decision_confidence: string;
          decision_note: string;
          decision_reason: string;
          decision_source: string;
          distance: number;
          min_f: number;
          min_wind_chill_f: number;
          prior_high_f: number;
          snow_depth_in: number;
          snow_in: number;
          weekday: number;
        }[];
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalAmplify">;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    keyof (DefaultSchema["Tables"] & DefaultSchema["Views"]) | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"] | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {},
  },
} as const;
