---
sidebar_position: 8
---

# Chapter 8: Navigation, SLAM & Motion Planning

Having covered robot description, simulation, and perception, we now move to a crucial aspect of robotics: enabling robots to move intelligently through their environment. This chapter delves into the core concepts of robot navigation, including **Localization**, **Mapping (SLAM - Simultaneous Localization and Mapping)**, and **Path Planning**. We will primarily use the **ROS 2 Nav2** stack, a powerful framework for autonomous navigation.

## 8.1 Introduction to Robot Navigation

For a robot to navigate autonomously, it needs answers to three fundamental questions:

1.  **Where am I? (Localization):** Determining the robot's position and orientation within a known map.
2.  **What does the world look like? (Mapping):** Creating or maintaining a representation of the environment.
3.  **How do I get there? (Path Planning):** Generating a collision-free path from the robot's current location to a desired goal.

**SLAM** combines localization and mapping. It's the problem of building a map of an unknown environment while simultaneously localizing the robot within that map.

**ROS 2 Nav2** is the successor to ROS 1's navigation stack. It provides a full suite of modular components for autonomous navigation, including algorithms for SLAM, planning, and control.

## 8.2 Implementing a Basic SLAM System with ROS 2 Nav2

To implement SLAM, our robot needs sensors (like LiDAR or depth cameras) to perceive the environment and odometry to estimate its motion. We'll use a simulated differential drive robot in Gazebo for this exercise.

### 8.2.1 Setting Up a Simulated Robot for Nav2 (Conceptual)

For Nav2, a robot typically needs:

*   **URDF with `ros2_control`:** To define the robot's kinematics and enable velocity control for its wheels.
*   **LiDAR or Depth Camera:** For environmental perception (e.g., `sensor_msgs/LaserScan` or `sensor_msgs/PointCloud2`).
*   **Odometry Source:** Often provided by the simulator (`nav_msgs/Odometry`) or a `robot_localization` node based on IMU/wheel encoders.
*   **TF2 Transforms:** The `robot_state_publisher` and other nodes must publish the necessary TF2 transforms (`map` -> `odom`, `odom` -> `base_link`, `base_link` -> `laser_frame`, etc.).

This setup involves creating a more complex URDF/XACRO and launch files than our two-link arm. For a differential drive robot, you would typically use `gazebo_ros_diff_drive` plugin for odometry and control, and a `gazebo_ros_laser` or `gazebo_ros_camera` plugin for sensing.

#### Pseudo-code for a minimal robot launch for Nav2:

```python
# pseudo_robot_nav2_launch.py

import os
from ament_index_python.packages import get_package_share_directory
from launch import LaunchDescription
from launch.actions import IncludeLaunchDescription
from launch.launch_description_sources import PythonLaunchDescriptionSource
from launch_ros.actions import Node

def generate_launch_description():
    pkg_name = 'my_robot_nav_pkg' # Assuming a new package for nav2 specific files
    robot_urdf_path = os.path.join(get_package_share_directory(pkg_name), 'urdf', 'my_diff_drive_robot.urdf')
    world_file_path = os.path.join(get_package_share_directory(pkg_name), 'worlds', 'empty_world.world')

    # Launch Gazebo
    gazebo_launch = IncludeLaunchDescription(
        PythonLaunchDescriptionSource([
            os.path.join(get_package_share_directory('gazebo_ros'), 'launch', 'gazebo.launch.py')
        ]),
        launch_arguments={'world': world_file_path}.items()
    )

    # Robot State Publisher Node
    robot_state_publisher_node = Node(
        package='robot_state_publisher',
        executable='robot_state_publisher',
        parameters=[{'robot_description': open(robot_urdf_path).read()}],
        output='screen'
    )

    # Spawn the robot in Gazebo
    spawn_entity = Node(
        package='gazebo_ros',
        executable='spawn_entity.py',
        arguments=['-entity', 'my_diff_drive_robot', '-file', robot_urdf_path],
        output='screen'
    )

    return LaunchDescription([
        gazebo_launch,
        robot_state_publisher_node,
        spawn_entity,
        # ... possibly more nodes for controllers, etc.
    ])
```

### 8.2.2 Running SLAM Toolbox with Nav2

Nav2 integrates with **SLAM Toolbox**, a highly efficient and accurate 2D SLAM system. To run it, you would typically use a Nav2 launch file.

1.  **Install Nav2:**

    ```bash
    sudo apt install ros-jazzy-navigation2 ros-jazzy-nav2-bringup ros-jazzy-slam-toolbox
    ```

2.  **Launch the Nav2 stack with SLAM:** Nav2 provides example launch files that combine all necessary components.

    ```bash
    ros2 launch nav2_bringup bringup_launch.py use_sim_time:=True autostart:=True slam:=True default_bt_xml_path:=$(ros2 pkg prefix nav2_bt_navigator)/share/nav2_bt_navigator/behavior_trees/navigate_w_replanning_and_recovery.xml map_topic:=map
    ```
    **Explanation of arguments:**
    *   `use_sim_time:=True`: Important for simulated environments to synchronize with Gazebo's clock.
    *   `autostart:=True`: Automatically starts all Nav2 nodes.
    *   `slam:=True`: Enables the SLAM functionality (typically using SLAM Toolbox).
    *   `default_bt_xml_path`: Specifies the behavior tree for navigation.
    *   `map_topic:=map`: The topic where the generated map will be published.

3.  **Drive the robot:** With Nav2 and SLAM running, you can manually teleoperate your simulated robot (e.g., using `teleop_twist_keyboard` or a joystick) around the environment. As the robot moves, you will see a map being built in RViz.

**Exercise 8.1: Basic SLAM in Gazebo**

1.  Ensure you have a differential drive robot with a LiDAR in Gazebo, publishing `/odom` and `/scan` topics, and all necessary TF2 transforms.
2.  Launch the Nav2 stack with SLAM as shown above.
3.  In a new terminal, launch a teleoperation node (e.g., `ros2 run teleop_twist_keyboard teleop_twist_keyboard`).
4.  Open RViz2, add a `Map` display (subscribe to `/map` topic) and a `LaserScan` display (subscribe to `/scan` topic). Also add a `TF` display.
5.  Drive the robot around. Observe the map being built in RViz and the robot localizing itself within that map.

#### Diagram Placeholder: SLAM Process Flow
_Placeholder for a diagram illustrating the SLAM process: Robot Odometry + Sensor Data (LiDAR/Camera) -> SLAM Algorithm -> Map & Localized Pose._

## 8.3 Configuring and Utilizing Path Planners

Once a map is built (or provided), the robot needs to plan a path to a desired goal. Nav2 includes global and local planners.

*   **Global Planner:** Plans a path from the start to the goal using the entire known map. (e.g., `NavFn`, `SmacPlanner`)
*   **Local Planner:** Follows the global path while avoiding dynamic obstacles and making real-time adjustments. (e.g., `DWBLocalPlanner`, `TebLocalPlanner`)

### 8.3.1 Sending Navigation Goals

After building a map using SLAM, you can save it and then use it for autonomous navigation. Once the map is saved and loaded, and Nav2 is running (without SLAM, but with `map_server` and `amcl` for localization):

1.  **Initialize localization (AMCL):** In RViz2, use the `2D Pose Estimate` tool to tell the robot its approximate starting position on the map.
2.  **Send a navigation goal:** In RViz2, use the `2D Goal Pose` tool to click on a desired goal location and orientation on the map.
3.  **Observe planning:** The global planner will compute a path (green line), and the local planner will guide the robot along it, avoiding obstacles.

#### Pseudo-code for sending a goal programmatically (Python):

```python
# pseudo_nav_goal_sender.py

import rclpy
from rclpy.node import Node
from geometry_msgs.msg import PoseStamped
from nav2_msgs.action import NavigateToPose
from rclpy.action import ActionClient

class NavGoalSender(Node):

    def __init__(self):
        super().__init__('nav_goal_sender')
        self._action_client = ActionClient(self, NavigateToPose, 'navigate_to_pose')

    def send_goal(self, x, y, yaw):
        goal_msg = NavigateToPose.Goal()
        goal_msg.pose.header.frame_id = 'map'
        goal_msg.pose.pose.position.x = x
        goal_msg.pose.pose.position.y = y
        # Convert yaw to quaternion
        # ... (code to convert yaw to quaternion for goal_msg.pose.pose.orientation)

        self.get_logger().info('Waiting for action server...')
        self._action_client.wait_for_server()

        self.get_logger().info('Sending goal...')
        self._send_goal_future = self._action_client.send_goal_async(goal_msg)
        self._send_goal_future.add_done_callback(self.goal_response_callback)

    def goal_response_callback(self, future):
        goal_handle = future.result()
        if not goal_handle.accepted:
            self.get_logger().info('Goal rejected :(')
            return

        self.get_logger().info('Goal accepted :)')
        self._get_result_future = goal_handle.get_result_async()
        self._get_result_future.add_done_callback(self.get_result_callback)

    def get_result_callback(self, future):
        result = future.result().result
        if result.outcome == NavigateToPose.Result.SUCCEEDED:
            self.get_logger().info('Goal succeeded!')
        else:
            self.get_logger().info('Goal failed with reason: %s' % result.outcome)
        rclpy.shutdown()

def main(args=None):
    rclpy.init(args=args)

    nav_goal_sender = NavGoalSender()
    # Example: Send robot to (5, 5) with 0 yaw
    nav_goal_sender.send_goal(5.0, 5.0, 0.0)

    rclpy.spin(nav_goal_sender)

if __name__ == '__main__':
    main()
```

### 8.3.2 Nav2 Configuration (Conceptual)

Nav2's behavior is highly configurable through YAML files. These files define parameters for:

*   **Map Server:** Loading and managing maps.
*   **AMCL (Adaptive Monte Carlo Localization):** Particle filter for localization.
*   **Costmaps:** Representations of the environment with obstacle information for planning.
*   **Global and Local Planners:** Specific algorithms and their parameters.
*   **Controllers:** How the robot actually executes the planned velocities.

Customizing these parameters is crucial for optimal navigation performance in different environments and with various robot types.

## 8.4 Motion Planning Techniques for Humanoid Robots

Nav2 is primarily designed for wheeled robots. Humanoid robots introduce significantly more complexity due to their high degrees of freedom, balance constraints, and need for whole-body control.

### 8.4.1 Inverse Kinematics (IK)

**Inverse Kinematics** is a fundamental motion planning technique. Given a desired end-effector pose (position and orientation of a hand or foot), IK calculates the joint angles required to achieve that pose. For humanoids, this is complex due to redundancy (multiple joint configurations can achieve the same end-effector pose) and physical limits.

**Open Motion Planning Library (OMPL)** and **MoveIt 2** are powerful ROS 2 tools that integrate IK solvers and motion planners for complex manipulators and humanoid-like robots. MoveIt 2 provides a high-level interface for planning motions, avoiding obstacles, and executing trajectories.

#### Diagram Placeholder: Inverse Kinematics Concept
_Placeholder for a diagram illustrating a humanoid arm, with an end-effector target, and arrows showing how IK calculates the required joint angles to reach that target._

### 8.4.2 Whole-Body Control (WBC)

**Whole-Body Control (WBC)** is an advanced control strategy for humanoids that coordinates all joints and actuators to achieve a desired overall behavior (e.g., walking, balancing, manipulating an object) while respecting physical constraints (joint limits, balance, contact forces). WBC often involves solving optimization problems in real-time.

Key aspects of WBC:

*   **Balance Control:** Maintaining stability while moving or interacting.
*   **Contact Management:** Handling interactions with the ground or objects.
*   **Prioritization:** Achieving multiple tasks (e.g., reaching, walking) with different priorities.

Implementing WBC typically involves specialized control frameworks and advanced mathematical techniques beyond the scope of a foundational chapter, but it's essential to understand its role in complex humanoid locomotion.

#### Pseudo-code for a WBC task (conceptual):

```python
# pseudo_wbc_task_solver.py

# Imagine an abstract WBC solver interface
class WholeBodyController:
    def __init__(self, robot_model):
        self.robot = robot_model
        # Initialize internal state, optimization solver, etc.

    def set_desired_end_effector_pose(self, link_name, target_pose):
        # Add end-effector task to the controller's task list
        pass

    def set_desired_com_velocity(self, target_vel):
        # Add center of mass velocity task
        pass

    def solve(self, current_joint_states):
        # Solve the quadratic program or similar optimization
        # Returns desired joint torques or velocities
        desired_joint_commands = {...}
        return desired_joint_commands

# In a ROS 2 node:
# class HumanoidControlNode(Node):
#     ...
#     def control_loop(self):
#         current_states = self.get_joint_states()
#         self.wbc.set_desired_end_effector_pose('right_hand', target_pose)
#         self.wbc.set_desired_com_velocity(linear_velocity=0.1, angular_velocity=0.0)
#         joint_commands = self.wbc.solve(current_states)
#         self.publish_joint_commands(joint_commands)
#     ...

```

## 8.5 Conclusion

In this chapter, you've gained a comprehensive understanding of robot navigation fundamentals, including **Localization**, **Mapping (SLAM)**, and **Path Planning**. You've learned how to leverage the powerful **ROS 2 Nav2** stack to perform basic SLAM and send navigation goals in a simulated environment. Furthermore, we explored advanced motion planning techniques crucial for humanoid robots, such as **Inverse Kinematics (IK)** and **Whole-Body Control (WBC)**, providing a conceptual foundation for developing complex humanoid behaviors.

These capabilities are essential for enabling robots to act autonomously and intelligently within dynamic environments. With a grasp of these concepts, you are now ready to explore how machine learning, specifically reinforcement learning, can be applied to train complex humanoid controllers. In Chapter 9, we will dive into **Reinforcement Learning for Humanoid Control**.

## References & Further Reading
*   [ROS 2 Nav2 Documentation](https://navigation.ros.org/)
*   [SLAM Toolbox Documentation](https://github.com/SteveMacenski/slam_toolbox)
*   [MoveIt 2 Documentation](https://moveit.picknik.ai/main/index.html)
*   [Whole-Body Control Survey](https://hal.science/hal-02392461/document)

