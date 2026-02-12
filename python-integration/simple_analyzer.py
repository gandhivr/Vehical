#!/usr/bin/env python3
import sys
import json
import statistics
from datetime import datetime

def analyze_alcohol_levels(data):
    """Analyze alcohol test data using built-in Python libraries"""
    try:
        levels = [float(reading['level']) for reading in data]
        
        if not levels:
            return {'error': 'No data provided'}
        
        analysis = {
            'average': statistics.mean(levels),
            'max': max(levels),
            'min': min(levels),
            'median': statistics.median(levels),
            'count': len(levels),
            'risk_assessment': 'HIGH' if statistics.mean(levels) > 0.08 else 'MEDIUM' if statistics.mean(levels) > 0.05 else 'LOW',
            'timestamp': datetime.now().isoformat(),
            'above_limit_count': sum(1 for level in levels if level > 0.08),
            'above_limit_percentage': (sum(1 for level in levels if level > 0.08) / len(levels)) * 100
        }
        
        return analysis
    except Exception as e:
        return {'error': str(e)}

def analyze_driver_behavior(data):
    """Simple driver behavior analysis using built-in libraries"""
    try:
        if not data:
            return {'error': 'No behavior data provided'}
        
        # Extract numeric features
        speeds = [float(d.get('speed', 0)) for d in data if 'speed' in d]
        accelerations = [float(d.get('acceleration', 0)) for d in data if 'acceleration' in d]
        
        analysis = {
            'total_records': len(data),
            'speed_analysis': {
                'average': statistics.mean(speeds) if speeds else 0,
                'max': max(speeds) if speeds else 0,
                'min': min(speeds) if speeds else 0,
                'over_speed_limit': sum(1 for s in speeds if s > 80) if speeds else 0
            },
            'acceleration_analysis': {
                'average': statistics.mean(accelerations) if accelerations else 0,
                'harsh_acceleration': sum(1 for a in accelerations if a > 2) if accelerations else 0,
                'harsh_braking': sum(1 for a in accelerations if a < -2) if accelerations else 0
            },
            'recommendations': []
        }
        
        # Generate recommendations
        if analysis['speed_analysis']['over_speed_limit'] > 5:
            analysis['recommendations'].append("Frequent speeding detected - recommend speed awareness training")
        
        if analysis['acceleration_analysis']['harsh_acceleration'] > 3:
            analysis['recommendations'].append("Harsh acceleration patterns detected - recommend smooth driving training")
        
        if analysis['acceleration_analysis']['harsh_braking'] > 3:
            analysis['recommendations'].append("Frequent harsh braking detected - recommend defensive driving course")
        
        if not analysis['recommendations']:
            analysis['recommendations'].append("Driving patterns within acceptable parameters")
        
        return analysis
        
    except Exception as e:
        return {'error': str(e)}

if __name__ == '__main__':
    try:
        # Read JSON data from stdin
        input_data = json.loads(sys.stdin.read())
        
        # Determine analysis type based on data structure
        if isinstance(input_data, list) and len(input_data) > 0:
            if 'level' in input_data[0]:
                result = analyze_alcohol_levels(input_data)
            else:
                result = analyze_driver_behavior(input_data)
        else:
            result = {'error': 'Invalid data format'}
        
        print(json.dumps(result))
    except Exception as e:
        print(json.dumps({'error': f'Script error: {str(e)}'}))