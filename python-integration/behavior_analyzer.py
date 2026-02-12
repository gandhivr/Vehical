#!/usr/bin/env python3
import sys
import json
import pandas as pd
from sklearn.ensemble import IsolationForest
from sklearn.preprocessing import StandardScaler
import numpy as np

def analyze_driver_behavior(data):
    """Advanced driver behavior analysis using ML"""
    try:
        # Convert to DataFrame
        df = pd.DataFrame(data)
        
        # Feature engineering
        features = ['speed', 'acceleration', 'steering_angle', 'brake_pressure']
        available_features = [f for f in features if f in df.columns]
        
        if not available_features:
            return {'error': 'No valid features found'}
        
        # Anomaly detection
        scaler = StandardScaler()
        scaled_data = scaler.fit_transform(df[available_features])
        
        isolation_forest = IsolationForest(contamination=0.1, random_state=42)
        anomalies = isolation_forest.fit_predict(scaled_data)
        
        # Calculate risk scores
        risk_scores = isolation_forest.decision_function(scaled_data)
        
        analysis = {
            'total_records': len(df),
            'anomalies_detected': int(np.sum(anomalies == -1)),
            'anomaly_percentage': float(np.sum(anomalies == -1) / len(df) * 100),
            'average_risk_score': float(np.mean(risk_scores)),
            'high_risk_threshold': float(np.percentile(risk_scores, 10)),
            'features_analyzed': available_features,
            'recommendations': generate_recommendations(anomalies, risk_scores)
        }
        
        return analysis
        
    except Exception as e:
        return {'error': str(e)}

def generate_recommendations(anomalies, risk_scores):
    """Generate driving recommendations based on analysis"""
    recommendations = []
    
    anomaly_count = np.sum(anomalies == -1)
    avg_risk = np.mean(risk_scores)
    
    if anomaly_count > 5:
        recommendations.append("High number of driving anomalies detected - recommend driver training")
    
    if avg_risk < -0.5:
        recommendations.append("Consistently risky driving patterns - immediate intervention required")
    
    if len(recommendations) == 0:
        recommendations.append("Driving patterns within normal parameters")
    
    return recommendations

if __name__ == '__main__':
    input_data = json.loads(sys.stdin.read())
    result = analyze_driver_behavior(input_data)
    print(json.dumps(result))